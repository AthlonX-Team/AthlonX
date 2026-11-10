-- Programación de encuestas de carga.
-- Fijas: frecuencia (semanal, mensual, por actividad, días específicos, o actividad y días) + hora de envío del día elegido.
-- No fijas: se publican al momento o se programan para una fecha y hora.
-- Un trabajo cada 15 minutos abre los periodos que ya llegaron a su hora (occurrences). Idempotente.
-- Las actividades son las predefinidas en todas las cuentas: entrenamiento, partido y reunión.
-- schedule (jsonb): { weekdays: [1..7], month_days: [1..28 o -1], activities: ['training','match','meeting'],
--                     dates: ['2026-11-20'], send: { time: 'HH:MM' }, at: timestamptz (no fijas) }
-- send.offset (días a restar al día elegido) ya no se usa: si no viene, load_survey_send_at lo toma como 0.

alter table public.load_surveys add column if not exists schedule jsonb not null default '{}'::jsonb;
alter table public.load_surveys drop constraint if exists load_surveys_frequency_check;
alter table public.load_surveys add constraint load_surveys_frequency_check
  check (frequency in ('semanal', 'mensual', 'por_sesion', 'dias_especificos', 'actividad_y_dias'));

-- Crear encuesta: ahora con programación. No fijas se abren al momento o en su fecha programada.
drop function if exists public.create_load_survey(uuid, text, text, text, text, boolean, jsonb);
create or replace function public.create_load_survey(
  p_team uuid, p_title text, p_description text, p_kind text, p_frequency text,
  p_anonymous boolean, p_questions jsonb, p_schedule jsonb default '{}'::jsonb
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
  v_opens timestamptz;
begin
  if not public.is_team_coach(p_team) then raise exception 'Solo el entrenador o el owner del equipo puede crear encuestas.'; end if;
  if not public.persona_has_flag('entrenador_pro') then raise exception 'Crear encuestas es parte del plan Entrenador Pro.'; end if;
  if p_kind not in ('fija', 'no_fija') then raise exception 'Tipo de encuesta no válido.'; end if;
  if p_kind = 'fija' and p_frequency not in ('semanal', 'mensual', 'por_sesion', 'dias_especificos', 'actividad_y_dias') then
    raise exception 'Elige cuándo se publica la encuesta fija.';
  end if;
  if p_kind = 'no_fija' then p_frequency := null; end if;
  if p_kind = 'fija' and coalesce(p_schedule -> 'send' ->> 'time', '') = '' then
    p_schedule := jsonb_set(coalesce(p_schedule, '{}'::jsonb), '{send}', '{"offset": 0, "time": "08:00"}'::jsonb);
  end if;
  if jsonb_array_length(coalesce(p_questions, '[]'::jsonb)) = 0 then raise exception 'La encuesta necesita al menos una pregunta.'; end if;

  insert into public.load_surveys (id, team_id, title, description, kind, frequency, anonymous, created_by, schedule)
  values (v_id, p_team, trim(p_title), nullif(trim(coalesce(p_description, '')), ''), p_kind, p_frequency, coalesce(p_anonymous, false), auth.uid(), coalesce(p_schedule, '{}'::jsonb));

  for q in select value from jsonb_array_elements(p_questions) loop
    i := i + 1;
    insert into public.load_survey_questions (survey_id, position, type, label, help, required, options, min_value, max_value)
    values (v_id, i, q ->> 'type', trim(q ->> 'label'), nullif(trim(coalesce(q ->> 'help', '')), ''),
      coalesce((q ->> 'required')::boolean, false), coalesce(q -> 'options', '[]'::jsonb),
      (q ->> 'min')::numeric, (q ->> 'max')::numeric);
  end loop;

  if p_kind = 'no_fija' then
    v_opens := coalesce((p_schedule ->> 'at')::timestamptz, now());
    -- Si la hora ya llegó se abre ahora. Si es futura, el trabajo cada 15 minutos la abre a su hora (para no avisar antes).
    if v_opens <= now() then
      perform public.load_survey_open_custom(v_id, v_opens, 'U' || to_char(v_opens, 'YYYYMMDDHH24MI'));
    end if;
  end if;
  return v_id;
end;
$$;
revoke all on function public.create_load_survey(uuid, text, text, text, text, boolean, jsonb, jsonb) from public, anon;
grant execute on function public.create_load_survey(uuid, text, text, text, text, boolean, jsonb, jsonb) to authenticated;

-- Abre un periodo (occurrence) para una encuesta y avisa a los atletas activos del equipo. Idempotente por clave.
create or replace function public.load_survey_open_custom(p_survey uuid, p_opens timestamptz, p_key text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  s public.load_surveys;
  v_occ uuid;
  v_closes timestamptz := p_opens + interval '7 days';
begin
  select * into s from public.load_surveys where id = p_survey;
  if s.id is null or not s.active then return; end if;
  insert into public.load_survey_occurrences (survey_id, team_id, period_key, opens_at, closes_at)
  values (s.id, s.team_id, p_key, p_opens, v_closes)
  on conflict (survey_id, period_key) do nothing
  returning id into v_occ;
  if v_occ is not null then
    insert into public.user_notifications (recipient_user_id, title, body)
    select m.user_id, 'Encuesta de esfuerzo', '"' || s.title || '" está abierta. Respóndela antes del ' || to_char(v_closes at time zone 'America/Panama', 'DD/MM') || '.'
    from public.team_user_memberships m
    where m.team_id = s.team_id and m.status = 'active' and m.role = 'atleta' and m.user_id is not null;
  end if;
end;
$$;
revoke all on function public.load_survey_open_custom(uuid, timestamptz, text) from public, anon, authenticated;

-- Momento de envío de una regla: día (o día anterior) a la hora elegida, en hora de Panamá.
create or replace function public.load_survey_send_at(p_day date, p_send jsonb)
returns timestamptz
language sql
stable
as $$
  select ((p_day - coalesce((p_send ->> 'offset')::int, 0)) + coalesce((p_send ->> 'time')::time, time '08:00')) at time zone 'America/Panama';
$$;

-- Trabajo cada 15 minutos: abre los periodos de encuestas fijas (semanal, mensual, días específicos) cuya hora ya llegó.
create or replace function public.load_surveys_run_schedules()
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  s record;
  d date;
  wd integer;
  md integer;
  v_at timestamptz;
  n integer := 0;
  v_today date := (now() at time zone 'America/Panama')::date;
begin
  -- No fijas programadas: se abren y avisan cuando llega su hora.
  for s in select * from public.load_surveys where kind = 'no_fija' and active and schedule ? 'at' loop
    v_at := (s.schedule ->> 'at')::timestamptz;
    if now() >= v_at and now() < v_at + interval '1 day' then
      perform public.load_survey_open_custom(s.id, v_at, 'U' || to_char(v_at, 'YYYYMMDDHH24MI'));
      n := n + 1;
    end if;
  end loop;

  for s in select * from public.load_surveys where kind = 'fija' and active loop
    if s.frequency = 'semanal' then
      for wd in select jsonb_array_elements_text(coalesce(s.schedule -> 'weekdays', '[]'::jsonb))::int loop
        -- Día de la semana actual (lunes = 1).
        d := v_today - (extract(isodow from v_today)::int - wd);
        v_at := public.load_survey_send_at(d, s.schedule -> 'send');
        if now() >= v_at and now() < v_at + interval '1 day' then
          perform public.load_survey_open_custom(s.id, v_at, 'S' || to_char(v_at, 'YYYYMMDDHH24MI'));
          n := n + 1;
        end if;
      end loop;
    elsif s.frequency = 'mensual' then
      for md in select jsonb_array_elements_text(coalesce(s.schedule -> 'month_days', '[]'::jsonb))::int loop
        d := case when md = -1 then (date_trunc('month', v_today) + interval '1 month - 1 day')::date
                  else (date_trunc('month', v_today) + make_interval(days => md - 1))::date end;
        v_at := public.load_survey_send_at(d, s.schedule -> 'send');
        if now() >= v_at and now() < v_at + interval '1 day' then
          perform public.load_survey_open_custom(s.id, v_at, 'M' || to_char(v_at, 'YYYYMMDDHH24MI'));
          n := n + 1;
        end if;
      end loop;
    elsif s.frequency in ('dias_especificos', 'actividad_y_dias') then
      for d in select (jsonb_array_elements_text(coalesce(s.schedule -> 'dates', '[]'::jsonb)))::date loop
        v_at := public.load_survey_send_at(d, s.schedule -> 'send');
        if now() >= v_at and now() < v_at + interval '1 day' then
          perform public.load_survey_open_custom(s.id, v_at, 'D' || to_char(v_at, 'YYYYMMDDHH24MI'));
          n := n + 1;
        end if;
      end loop;
    end if;
  end loop;
  return n;
end;
$$;
revoke all on function public.load_surveys_run_schedules() from public, anon, authenticated;

select cron.unschedule(jobid) from cron.job where jobname = 'load-surveys-open-periods';
select cron.unschedule(jobid) from cron.job where jobname = 'load-surveys-run-schedules';
select cron.schedule('load-surveys-run-schedules', '*/15 * * * *', $$ select public.load_surveys_run_schedules() $$);

-- Actividades: una encuesta «por actividad» se abre después de cada actividad del tipo elegido (1 hora después de que termina).
create or replace function public.load_survey_on_activity(p_team uuid, p_type text, p_key text, p_starts timestamptz, p_minutes integer)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  s record;
  v_opens timestamptz := p_starts + make_interval(mins => coalesce(p_minutes, 60)) + interval '1 hour';
begin
  for s in select id from public.load_surveys
    where team_id = p_team and kind = 'fija' and active
      and frequency in ('por_sesion', 'actividad_y_dias')
      and coalesce(schedule -> 'activities', '[]'::jsonb) ? p_type
  loop
    perform public.load_survey_open_custom(s.id, v_opens, 'A' || p_key);
  end loop;
end;
$$;
revoke all on function public.load_survey_on_activity(uuid, text, text, timestamptz, integer) from public, anon, authenticated;

-- Entrenamientos (sesiones) y eventos del calendario de equipo abren las encuestas por actividad.
create or replace function public.load_survey_on_training_session()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.load_survey_on_activity(new.team_id, 'training', new.id::text, new.starts_at, new.duration_min);
  return new;
end;
$$;

create or replace function public.load_survey_on_team_event()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.event_type in ('match', 'meeting') then
    perform public.load_survey_on_activity(new.team_id, new.event_type, new.id::text, new.starts_at, extract(epoch from (new.ends_at - new.starts_at))::int / 60);
  end if;
  return new;
end;
$$;
drop trigger if exists load_survey_team_event_trigger on public.team_calendar_events;
create trigger load_survey_team_event_trigger after insert on public.team_calendar_events
  for each row execute function public.load_survey_on_team_event();

-- Compatibilidad: la función vieja de periodos ya no se usa; el trabajo nuevo la reemplaza.
