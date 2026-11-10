-- Carga y salud, fase 2: encuestas de esfuerzo, disponibilidad y vista del cuerpo técnico.
-- Reglas:
--   · Crear encuestas (fijas o no fijas) y gestionar la carga requiere el plan Pro del entrenador (entrenador_pro).
--   · Encuesta FIJA: se envía sola según su frecuencia (por sesión, semanal o mensual). Genera estadística (promedio de la escala).
--   · Encuesta NO FIJA: la crea el entrenador cada vez; no se repite sola y no genera estadística.
--   · Respuestas: escala 0–10, opción única, casillas, desplegable, texto corto, párrafo, sí/no, número y fecha.
--   · Disponibilidad (disponible, limitado, no disponible) la define el cuerpo técnico; la ve el cuerpo técnico del equipo.
-- Idempotente. Depende de injuries-migration (can_see_athlete_health, log_injury_access) y de plans.feature_flags.

-- ── Plan del usuario ────────────────────────────────────────────────────────
create or replace function public.persona_has_flag(p_flag text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((
    select (p.feature_flags ->> p_flag) = 'true'
    from public.plans p
    where p.code = coalesce((
      select ap.plan_code from public.account_plans ap
      where ap.account_type = 'persona' and ap.account_id = auth.uid()
        and (ap.ends_at is null or ap.ends_at > now())
    ), 'libre')
  ), false);
$$;
revoke all on function public.persona_has_flag(text) from public, anon;
grant execute on function public.persona_has_flag(text) to authenticated;

-- ── Quién gestiona la carga de un equipo: entrenador o owner activo ─────────
create or replace function public.is_team_coach(p_team uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select auth.uid() is not null and exists (
    select 1 from public.team_user_memberships m
    where m.team_id = p_team and m.user_id = auth.uid() and m.status = 'active'
      and m.role in ('entrenador', 'owner')
  );
$$;
revoke all on function public.is_team_coach(uuid) from public, anon;
grant execute on function public.is_team_coach(uuid) to authenticated;

-- ── Cuerpo técnico (entrenador, owner o staff con cargo) ───────────────────
create or replace function public.is_team_staff(p_team uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select auth.uid() is not null and exists (
    select 1 from public.team_user_memberships m
    where m.team_id = p_team and m.user_id = auth.uid() and m.status = 'active'
      and (m.role in ('entrenador', 'owner') or m.staff_position_code is not null)
  );
$$;
revoke all on function public.is_team_staff(uuid) from public, anon;
grant execute on function public.is_team_staff(uuid) to authenticated;

-- ── Tablas ──────────────────────────────────────────────────────────────────
create table if not exists public.load_surveys (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references public.teams(id) on delete cascade,
  title text not null check (length(trim(title)) > 0),
  description text,
  kind text not null check (kind in ('fija', 'no_fija')),
  frequency text check (frequency in ('por_sesion', 'semanal', 'mensual')),
  anonymous boolean not null default false,
  active boolean not null default true,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  check ((kind = 'fija' and frequency is not null) or (kind = 'no_fija' and frequency is null))
);

create table if not exists public.load_survey_questions (
  id uuid primary key default gen_random_uuid(),
  survey_id uuid not null references public.load_surveys(id) on delete cascade,
  position integer not null,
  type text not null check (type in ('escala', 'opcion_unica', 'casillas', 'desplegable', 'texto_corto', 'parrafo', 'si_no', 'numero', 'fecha')),
  label text not null check (length(trim(label)) > 0),
  help text,
  required boolean not null default false,
  options jsonb not null default '[]'::jsonb,
  min_value numeric,
  max_value numeric,
  unique (survey_id, position)
);

create table if not exists public.load_survey_occurrences (
  id uuid primary key default gen_random_uuid(),
  survey_id uuid not null references public.load_surveys(id) on delete cascade,
  team_id uuid not null references public.teams(id) on delete cascade,
  period_key text not null,
  opens_at timestamptz not null,
  closes_at timestamptz not null,
  created_at timestamptz not null default now(),
  unique (survey_id, period_key)
);
create index if not exists load_occ_team_idx on public.load_survey_occurrences (team_id, closes_at);

create table if not exists public.load_survey_responses (
  id uuid primary key default gen_random_uuid(),
  occurrence_id uuid not null references public.load_survey_occurrences(id) on delete cascade,
  athlete_id uuid not null references auth.users(id) on delete cascade,
  submitted_at timestamptz not null default now(),
  unique (occurrence_id, athlete_id)
);

create table if not exists public.load_survey_answers (
  response_id uuid not null references public.load_survey_responses(id) on delete cascade,
  question_id uuid not null references public.load_survey_questions(id) on delete cascade,
  value jsonb not null,
  primary key (response_id, question_id)
);

create table if not exists public.athlete_availability (
  team_id uuid not null references public.teams(id) on delete cascade,
  athlete_id uuid not null references auth.users(id) on delete cascade,
  status text not null default 'disponible' check (status in ('disponible', 'limitado', 'no_disponible')),
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now(),
  primary key (team_id, athlete_id)
);

-- ── Crear encuesta (solo Pro, solo entrenador/owner) ───────────────────────
create or replace function public.create_load_survey(
  p_team uuid, p_title text, p_description text, p_kind text, p_frequency text,
  p_anonymous boolean, p_questions jsonb
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid := gen_random_uuid();
  q jsonb;
  i integer := 0;
begin
  if not public.is_team_coach(p_team) then raise exception 'Solo el entrenador o el owner del equipo puede crear encuestas.'; end if;
  if not public.persona_has_flag('entrenador_pro') then raise exception 'Crear encuestas es parte del plan Entrenador Pro.'; end if;
  if p_kind = 'fija' and p_frequency is null then raise exception 'Elige la frecuencia de la encuesta fija.'; end if;
  if p_kind = 'no_fija' then p_frequency := null; end if;
  if jsonb_array_length(coalesce(p_questions, '[]'::jsonb)) = 0 then raise exception 'La encuesta necesita al menos una pregunta.'; end if;

  insert into public.load_surveys (id, team_id, title, description, kind, frequency, anonymous, created_by)
  values (v_id, p_team, trim(p_title), nullif(trim(coalesce(p_description, '')), ''), p_kind, p_frequency, coalesce(p_anonymous, false), auth.uid());

  for q in select value from jsonb_array_elements(p_questions) loop
    i := i + 1;
    insert into public.load_survey_questions (survey_id, position, type, label, help, required, options, min_value, max_value)
    values (v_id, i, q ->> 'type', trim(q ->> 'label'), nullif(trim(coalesce(q ->> 'help', '')), ''),
      coalesce((q ->> 'required')::boolean, false), coalesce(q -> 'options', '[]'::jsonb),
      (q ->> 'min')::numeric, (q ->> 'max')::numeric);
  end loop;

  -- Una encuesta fija mensual o semanal crea su primer periodo ya; por sesión lo crea el trigger de sesiones.
  if p_kind = 'fija' and p_frequency = 'mensual' then
    perform public.load_survey_open_period(v_id, date_trunc('month', now()));
  elsif p_kind = 'fija' and p_frequency = 'semanal' then
    perform public.load_survey_open_period(v_id, date_trunc('week', now()));
  end if;
  return v_id;
end;
$$;
revoke all on function public.create_load_survey(uuid, text, text, text, text, boolean, jsonb) from public, anon;
grant execute on function public.create_load_survey(uuid, text, text, text, text, boolean, jsonb) to authenticated;

-- Abre el periodo de una encuesta fija (semanal o mensual) y avisa a los atletas activos del equipo.
create or replace function public.load_survey_open_period(p_survey uuid, p_start timestamptz)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  s public.load_surveys;
  v_key text;
  v_end timestamptz;
  v_occ uuid;
begin
  select * into s from public.load_surveys where id = p_survey;
  if s.id is null or not s.active or s.kind <> 'fija' or s.frequency not in ('semanal', 'mensual') then return; end if;
  if s.frequency = 'mensual' then
    v_key := 'M' || to_char(p_start, 'YYYY-MM');
    v_end := date_trunc('month', p_start) + interval '1 month';
  else
    v_key := 'W' || to_char(p_start, 'IYYY-IW');
    v_end := date_trunc('week', p_start) + interval '1 week';
  end if;
  insert into public.load_survey_occurrences (survey_id, team_id, period_key, opens_at, closes_at)
  values (s.id, s.team_id, v_key, p_start, v_end)
  on conflict (survey_id, period_key) do nothing
  returning id into v_occ;
  if v_occ is not null then
    insert into public.user_notifications (recipient_user_id, title, body)
    select m.user_id, 'Encuesta de esfuerzo', '"' || s.title || '" está abierta. Respóndela antes del ' || to_char(v_end at time zone 'America/Panama', 'DD/MM') || '.'
    from public.team_user_memberships m
    where m.team_id = s.team_id and m.status = 'active' and m.role = 'atleta' and m.user_id is not null;
  end if;
end;
$$;
revoke all on function public.load_survey_open_period(uuid, timestamptz) from public, anon, authenticated;

-- Trigger: una encuesta fija «por sesión» abre un periodo por cada sesión de entrenamiento del equipo.
create or replace function public.load_survey_on_training_session()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  s record;
begin
  for s in select id, title from public.load_surveys where team_id = new.team_id and kind = 'fija' and frequency = 'por_sesion' and active loop
    insert into public.load_survey_occurrences (survey_id, team_id, period_key, opens_at, closes_at)
    values (s.id, new.team_id, 'S' || new.id::text, new.starts_at - interval '1 day', new.starts_at + make_interval(mins => coalesce(new.duration_min, 60)) + interval '1 day')
    on conflict (survey_id, period_key) do nothing;
    insert into public.user_notifications (recipient_user_id, title, body)
    select m.user_id, 'Encuesta de esfuerzo', '"' || s.title || '" de la sesión del ' || to_char(new.starts_at at time zone 'America/Panama', 'DD/MM') || '.'
    from public.team_user_memberships m
    where m.team_id = new.team_id and m.status = 'active' and m.role = 'atleta' and m.user_id is not null;
  end loop;
  return new;
end;
$$;
drop trigger if exists load_survey_session_trigger on public.team_training_sessions;
create trigger load_survey_session_trigger after insert on public.team_training_sessions
  for each row execute function public.load_survey_on_training_session();

-- Cron diario: abre los periodos semanales y mensuales de las encuestas fijas.
create or replace function public.load_surveys_open_periods()
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  s record;
  n integer := 0;
begin
  for s in select id from public.load_surveys where kind = 'fija' and frequency = 'mensual' and active loop
    perform public.load_survey_open_period(s.id, date_trunc('month', now()));
    n := n + 1;
  end loop;
  for s in select id from public.load_surveys where kind = 'fija' and frequency = 'semanal' and active loop
    perform public.load_survey_open_period(s.id, date_trunc('week', now()));
    n := n + 1;
  end loop;
  return n;
end;
$$;
revoke all on function public.load_surveys_open_periods() from public, anon, authenticated;
select cron.unschedule(jobid) from cron.job where jobname = 'load-surveys-open-periods';
select cron.schedule('load-surveys-open-periods', '10 5 * * *', $$ select public.load_surveys_open_periods() $$);

-- ── Encuestas abiertas para el atleta, y envío de respuestas ───────────────
create or replace function public.my_open_load_surveys()
returns table (occurrence_id uuid, survey_id uuid, team_id uuid, title text, description text, kind text, frequency text, closes_at timestamptz, questions jsonb)
language sql
stable
security definer
set search_path = public
as $$
  select o.id, s.id, s.team_id, s.title, s.description, s.kind, s.frequency, o.closes_at,
    coalesce((select jsonb_agg(jsonb_build_object('id', q.id, 'type', q.type, 'label', q.label, 'help', q.help, 'required', q.required, 'options', q.options, 'min', q.min_value, 'max', q.max_value) order by q.position)
      from public.load_survey_questions q where q.survey_id = s.id), '[]'::jsonb)
  from public.load_survey_occurrences o
  join public.load_surveys s on s.id = o.survey_id and s.active
  join public.team_user_memberships m on m.team_id = o.team_id and m.user_id = auth.uid() and m.status = 'active' and m.role = 'atleta'
  where now() >= o.opens_at and now() < o.closes_at
    and not exists (select 1 from public.load_survey_responses r where r.occurrence_id = o.id and r.athlete_id = auth.uid())
  order by o.closes_at;
$$;
grant execute on function public.my_open_load_surveys() to authenticated;

create or replace function public.submit_load_survey(p_occurrence uuid, p_answers jsonb)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  o public.load_survey_occurrences;
  v_response uuid := gen_random_uuid();
  q record;
  a jsonb;
  v_value jsonb;
begin
  select * into o from public.load_survey_occurrences where id = p_occurrence;
  if o.id is null or now() < o.opens_at or now() >= o.closes_at then raise exception 'Esta encuesta no está abierta.'; end if;
  if not exists (select 1 from public.team_user_memberships m where m.team_id = o.team_id and m.user_id = auth.uid() and m.status = 'active' and m.role = 'atleta') then
    raise exception 'Solo los atletas activos del equipo pueden responder.';
  end if;
  if exists (select 1 from public.load_survey_responses r where r.occurrence_id = o.id and r.athlete_id = auth.uid()) then
    raise exception 'Ya respondiste esta encuesta.';
  end if;
  -- Obligatorias
  for q in select * from public.load_survey_questions where survey_id = o.survey_id and required loop
    a := (select x from jsonb_array_elements(coalesce(p_answers, '[]'::jsonb)) x where x ->> 'question_id' = q.id::text limit 1);
    v_value := a -> 'value';
    if v_value is null or v_value = 'null'::jsonb or v_value = '""'::jsonb or v_value = '[]'::jsonb then
      raise exception 'Falta responder: %', q.label;
    end if;
  end loop;
  insert into public.load_survey_responses (id, occurrence_id, athlete_id) values (v_response, o.id, auth.uid());
  insert into public.load_survey_answers (response_id, question_id, value)
  select v_response, (x ->> 'question_id')::uuid, x -> 'value'
  from jsonb_array_elements(coalesce(p_answers, '[]'::jsonb)) x
  where exists (select 1 from public.load_survey_questions qq where qq.id = (x ->> 'question_id')::uuid and qq.survey_id = o.survey_id)
    and x -> 'value' is not null and x -> 'value' <> 'null'::jsonb;
  return v_response;
end;
$$;
revoke all on function public.submit_load_survey(uuid, jsonb) from public, anon;
grant execute on function public.submit_load_survey(uuid, jsonb) to authenticated;

-- ── Vista del entrenador: respuestas y promedio (las encuestas no fijas no generan estadística) ──
create or replace function public.load_survey_summary(p_survey uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  s public.load_surveys;
  v_result jsonb;
begin
  select * into s from public.load_surveys where id = p_survey;
  if s.id is null or not public.is_team_coach(s.team_id) then raise exception 'Sin acceso a esta encuesta.'; end if;
  select jsonb_build_object(
    'survey', jsonb_build_object('id', s.id, 'title', s.title, 'kind', s.kind, 'frequency', s.frequency, 'anonymous', s.anonymous),
    'occurrences', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', o.id, 'period_key', o.period_key, 'closes_at', o.closes_at,
        'responded', (select count(*) from public.load_survey_responses r where r.occurrence_id = o.id),
        'average', case when s.kind = 'fija' then (
          select round(avg((a.value #>> '{}')::numeric), 1)
          from public.load_survey_responses r join public.load_survey_answers a on a.response_id = r.id
          join public.load_survey_questions q on q.id = a.question_id and q.type = 'escala'
          where r.occurrence_id = o.id)
          else null end,
        'responses', case when s.anonymous then null else coalesce((
          select jsonb_agg(jsonb_build_object('athlete_id', r.athlete_id, 'name', coalesce(p.full_name, 'Atleta'),
            'scale', (select a.value from public.load_survey_answers a join public.load_survey_questions q on q.id = a.question_id and q.type = 'escala' where a.response_id = r.id limit 1)))
          from public.load_survey_responses r left join public.profiles p on p.id = r.athlete_id
          where r.occurrence_id = o.id), '[]'::jsonb) end
      ) order by o.closes_at desc)
      from public.load_survey_occurrences o where o.survey_id = s.id), '[]'::jsonb)
  ) into v_result;
  return v_result;
end;
$$;
revoke all on function public.load_survey_summary(uuid) from public, anon;
grant execute on function public.load_survey_summary(uuid) to authenticated;

-- ── Disponibilidad y vista de salud del equipo (cuerpo técnico) ───────────────
create or replace function public.team_players_health(p_team uuid)
returns table (athlete_id uuid, name text, shared boolean, injuries integer, availability text)
language sql
stable
security definer
set search_path = public
as $$
  select m.user_id, coalesce(p.full_name, 'Jugador'),
    coalesce(h.share_injuries, false),
    (select count(*)::integer from public.athlete_injuries i where i.athlete_id = m.user_id and i.status <> 'de_alta'),
    coalesce(av.status, 'disponible')
  from public.team_user_memberships m
  left join public.profiles p on p.id = m.user_id
  left join public.athlete_health_settings h on h.user_id = m.user_id
  left join public.athlete_availability av on av.team_id = m.team_id and av.athlete_id = m.user_id
  where m.team_id = p_team and m.role = 'atleta' and m.status = 'active' and m.user_id is not null
    and public.is_team_staff(p_team)
  order by coalesce(p.full_name, '');
$$;
grant execute on function public.team_players_health(uuid) to authenticated;

create or replace function public.set_athlete_availability(p_team uuid, p_athlete uuid, p_status text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_team_staff(p_team) then raise exception 'Solo el cuerpo técnico define la disponibilidad.'; end if;
  if not exists (select 1 from public.team_user_memberships m where m.team_id = p_team and m.user_id = p_athlete and m.role = 'atleta' and m.status = 'active') then
    raise exception 'Ese jugador no está activo en el equipo.';
  end if;
  insert into public.athlete_availability (team_id, athlete_id, status, updated_by, updated_at)
  values (p_team, p_athlete, p_status, auth.uid(), now())
  on conflict (team_id, athlete_id) do update set status = excluded.status, updated_by = excluded.updated_by, updated_at = excluded.updated_at;
end;
$$;
revoke all on function public.set_athlete_availability(uuid, uuid, text) from public, anon;
grant execute on function public.set_athlete_availability(uuid, uuid, text) to authenticated;

-- ── Permisos de tabla y políticas ─────────────────────────────────────────
alter table public.load_surveys enable row level security;
alter table public.load_survey_questions enable row level security;
alter table public.load_survey_occurrences enable row level security;
alter table public.load_survey_responses enable row level security;
alter table public.load_survey_answers enable row level security;
alter table public.athlete_availability enable row level security;

drop policy if exists load_surveys_coach on public.load_surveys;
create policy load_surveys_coach on public.load_surveys for all to authenticated
  using (public.is_team_coach(team_id)) with check (public.is_team_coach(team_id));
drop policy if exists load_questions_coach on public.load_survey_questions;
create policy load_questions_coach on public.load_survey_questions for select to authenticated
  using (exists (select 1 from public.load_surveys s where s.id = survey_id and public.is_team_coach(s.team_id)));
drop policy if exists load_occ_coach on public.load_survey_occurrences;
create policy load_occ_coach on public.load_survey_occurrences for select to authenticated
  using (public.is_team_coach(team_id));
drop policy if exists load_resp_own on public.load_survey_responses;
create policy load_resp_own on public.load_survey_responses for select to authenticated
  using (athlete_id = auth.uid());
drop policy if exists load_ans_own on public.load_survey_answers;
create policy load_ans_own on public.load_survey_answers for select to authenticated
  using (exists (select 1 from public.load_survey_responses r where r.id = response_id and r.athlete_id = auth.uid()));
drop policy if exists availability_staff_read on public.athlete_availability;
create policy availability_staff_read on public.athlete_availability for select to authenticated
  using (public.is_team_staff(team_id));

grant select, insert, update, delete on public.load_surveys to authenticated, service_role;
grant select, insert, update, delete on public.load_survey_questions to authenticated, service_role;
grant select, insert, update, delete on public.load_survey_occurrences to authenticated, service_role;
grant select, insert, update, delete on public.load_survey_responses to authenticated, service_role;
grant select, insert, update, delete on public.load_survey_answers to authenticated, service_role;
grant select, insert, update, delete on public.athlete_availability to authenticated, service_role;
