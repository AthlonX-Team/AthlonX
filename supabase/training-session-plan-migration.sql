-- La sesión es el plan de entrenamiento del entrenador. Ahora puede:
--  · enlazarse a un evento del calendario del equipo (repetido o suelto),
--  · ser un documento subido (PDF o imagen) en vez de escribirse a mano.
-- Se deja de usar la duración: la pone el evento del calendario.

alter table public.team_training_sessions
  add column if not exists calendar_event_id uuid references public.team_calendar_events(id) on delete set null,
  add column if not exists occurrence_date date,
  add column if not exists plan_path text,
  add column if not exists plan_mime text,
  add column if not exists plan_nombre text,
  add column if not exists updated_at timestamptz not null default now();

alter table public.team_training_sessions alter column duration_min drop not null;

create index if not exists team_training_sessions_evento_idx
  on public.team_training_sessions (calendar_event_id, occurrence_date);

-- Eventos del calendario del equipo a los que se puede enlazar una sesión.
-- Expande los repetidos igual que calendar_my_feed.
create or replace function public.team_calendar_options(p_team uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if public.calendar_team_role(p_team) is null then
    raise exception 'No perteneces a este equipo.';
  end if;
  return coalesce((
    select jsonb_agg(to_jsonb(x) order by x.inicia)
    from (
      select e.id as evento, e.title as titulo, e.event_type::text as tipo,
        e.starts_at + occ.shift as inicia,
        ((e.starts_at + occ.shift) at time zone 'America/Panama')::date as fecha
      from public.team_calendar_events e
      cross join lateral (
        select n, case e.repeat_rule
                    when 'weekly' then make_interval(weeks => n)
                    when 'monthly' then make_interval(months => n)
                    else make_interval() end as shift
        from generate_series(0, 60) as n where e.repeat_rule <> 'none' or n = 0
      ) occ
      where e.team_id = p_team
        and e.event_type in ('training', 'match')
        and (e.repeat_until is null or e.starts_at + occ.shift <= e.repeat_until)
        and e.starts_at + occ.shift between now() - interval '14 days' and now() + interval '90 days'
      -- Tope alto: con varias series semanales, 60 se quedaba corto y truncaba la lista.
      limit 200
    ) x), '[]'::jsonb);
end;
$$;
revoke all on function public.team_calendar_options(uuid) from public, anon;
grant execute on function public.team_calendar_options(uuid) to authenticated;

-- Crear o actualizar una sesión. p_ejercicios nulo deja los que ya tiene.
create or replace function public.save_training_session(
  p_team uuid,
  p_titulo text,
  p_inicia timestamptz default null,
  p_division uuid default null,
  p_notas text default null,
  p_ejercicios jsonb default null,
  p_evento uuid default null,
  p_fecha date default null,
  p_plan_path text default null,
  p_plan_mime text default null,
  p_plan_nombre text default null,
  p_sesion uuid default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid := p_sesion;
  v_inicia timestamptz := p_inicia;
  v_fecha date := p_fecha;
  q jsonb;
  i integer := 0;
begin
  if public.calendar_team_role(p_team) not in ('owner', 'entrenador') then
    raise exception 'Solo el entrenador o el owner del equipo puede planificar sesiones.';
  end if;
  if coalesce(trim(p_titulo), '') = '' then raise exception 'Ponle un título a la sesión.'; end if;

  -- Si se enlaza a un evento del calendario, la fecha sale de ahí.
  if p_evento is not null then
    if not exists (select 1 from public.team_calendar_events e where e.id = p_evento and e.team_id = p_team) then
      raise exception 'Ese evento no es de este equipo.';
    end if;
    if v_fecha is null then
      select ((e.starts_at at time zone 'America/Panama')::date) into v_fecha
      from public.team_calendar_events e where e.id = p_evento;
    end if;
    if v_inicia is null then
      select e.starts_at into v_inicia from public.team_calendar_events e where e.id = p_evento;
    end if;
  end if;
  if v_inicia is null then raise exception 'Elige la fecha de la sesión o enlázala a un evento del calendario.'; end if;

  if v_id is null then
    insert into public.team_training_sessions
      (team_id, division_id, title, starts_at, notes, created_by, calendar_event_id, occurrence_date, plan_path, plan_mime, plan_nombre)
    values (p_team, p_division, trim(p_titulo), v_inicia, nullif(trim(coalesce(p_notas, '')), ''), auth.uid(),
            p_evento, v_fecha, p_plan_path, p_plan_mime, p_plan_nombre)
    returning id into v_id;
  else
    update public.team_training_sessions
    set title = trim(p_titulo),
        starts_at = v_inicia,
        division_id = p_division,
        notes = nullif(trim(coalesce(p_notas, '')), ''),
        calendar_event_id = p_evento,
        occurrence_date = v_fecha,
        plan_path = coalesce(p_plan_path, plan_path),
        plan_mime = coalesce(p_plan_mime, plan_mime),
        plan_nombre = coalesce(p_plan_nombre, plan_nombre),
        updated_at = now()
    where id = v_id and team_id = p_team;
    if not found then raise exception 'Esa sesión no es de este equipo.'; end if;
  end if;

  -- Un plan escrito a mano reemplaza al documento, y al revés.
  if p_ejercicios is not null then
    delete from public.team_training_exercises where session_id = v_id;
    for q in select value from jsonb_array_elements(p_ejercicios) loop
      if coalesce(trim(q ->> 'name'), '') <> '' then
        insert into public.team_training_exercises (session_id, name, detail, position)
        values (v_id, trim(q ->> 'name'), nullif(trim(coalesce(q ->> 'detail', '')), ''), i);
        i := i + 1;
      end if;
    end loop;
    if i > 0 then
      update public.team_training_sessions
      set plan_path = null, plan_mime = null, plan_nombre = null where id = v_id;
    end if;
  elsif p_plan_path is not null then
    delete from public.team_training_exercises where session_id = v_id;
  end if;

  return v_id;
end;
$$;
revoke all on function public.save_training_session(uuid, text, timestamptz, uuid, text, jsonb, uuid, date, text, text, text, uuid) from public, anon;
grant execute on function public.save_training_session(uuid, text, timestamptz, uuid, text, jsonb, uuid, date, text, text, text, uuid) to authenticated;

-- Quién puede abrir el documento de una sesión: cualquier miembro activo del equipo.
create or replace function public.can_see_training_plan(p_path text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.team_training_sessions s
    join public.team_user_memberships m on m.team_id = s.team_id
    where s.plan_path = p_path and m.user_id = auth.uid() and m.status = 'active'
  );
$$;
revoke all on function public.can_see_training_plan(text) from public, anon;
grant execute on function public.can_see_training_plan(text) to authenticated;
