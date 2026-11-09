-- Reglas de recordatorio para eventos de equipo, organización y personales.
-- Cada regla se guarda como un número en reminder_minutes (las columnas existentes):
--   1 .. 99999999      minutos antes del inicio (anticipación libre).
--   100000000 + D*10000 + HH*100 + MM   el día D antes a las HH:MM (hora de Panamá). Ej.: 1 día antes a las 20:00 = 100012000.
--   >= 200000000       «repetir hasta confirmar»: se guarda, pero todavía no se envía.
-- Depende de calendar_send_due_reminders y calendar_reminders_sent. Idempotente.

create or replace function public.reminder_fire_at(p_code integer, p_start timestamptz)
returns timestamptz
language sql
stable
set search_path = public
as $$
  select case
    when p_code is null then null
    when p_code < 100000000 then p_start - make_interval(mins => p_code)
    when p_code < 200000000 then (
      ((p_start at time zone 'America/Panama')::date - ((p_code - 100000000) / 10000))
      + make_interval(hours => ((p_code - 100000000) % 10000) / 100, mins => p_code % 100)
    ) at time zone 'America/Panama'
    else null
  end;
$$;

create or replace function public.calendar_send_due_reminders()
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  n integer := 0;
  total integer := 0;
begin
  -- Equipo
  with due as (
    select distinct m.user_id, e.id as event_id, occ.start_at as occurrence_start, r.code as minutes_before, e.title
    from public.team_calendar_events e
    join public.team_user_memberships m on m.team_id = e.team_id and m.status = 'active' and m.user_id is not null
    cross join lateral unnest(e.reminder_minutes) as r(code)
    cross join lateral (
      select e.starts_at + case e.repeat_rule when 'weekly' then make_interval(weeks => k) when 'monthly' then make_interval(months => k) else make_interval() end as start_at
      from generate_series(0, 300) as k where e.repeat_rule <> 'none' or k = 0
    ) occ
    where (e.repeat_until is null or occ.start_at <= e.repeat_until)
      and occ.start_at > now()
      and public.reminder_fire_at(r.code, occ.start_at) <= now()
  ), new_rows as (
    insert into public.calendar_reminders_sent (user_id, source, event_id, starts_at, minutes_before)
    select d.user_id, 'team', d.event_id, d.occurrence_start, d.minutes_before from due d
    on conflict do nothing
    returning user_id, event_id, starts_at
  )
  insert into public.user_notifications (recipient_user_id, title, body)
  select nr.user_id, 'Recordatorio de actividad',
    '"' || e.title || '" empieza a las ' || to_char(nr.starts_at at time zone 'America/Panama', 'HH24:MI') || '.'
  from new_rows nr join public.team_calendar_events e on e.id = nr.event_id;
  get diagnostics n = row_count;
  total := total + n;

  -- Organización
  with due as (
    select distinct m.user_id, e.id as event_id, occ.start_at as occurrence_start, r.code as minutes_before, e.title
    from public.organization_calendar_events e
    join public.organization_members m on m.organization_id = e.organization_id and m.status = 'active' and m.user_id is not null
    cross join lateral unnest(e.reminder_minutes) as r(code)
    cross join lateral (
      select e.starts_at + case e.repeat_rule when 'weekly' then make_interval(weeks => k) when 'monthly' then make_interval(months => k) else make_interval() end as start_at
      from generate_series(0, 300) as k where e.repeat_rule <> 'none' or k = 0
    ) occ
    where (e.repeat_until is null or occ.start_at <= e.repeat_until)
      and occ.start_at > now()
      and public.reminder_fire_at(r.code, occ.start_at) <= now()
  ), new_rows as (
    insert into public.calendar_reminders_sent (user_id, source, event_id, starts_at, minutes_before)
    select d.user_id, 'organization', d.event_id, d.occurrence_start, d.minutes_before from due d
    on conflict do nothing
    returning user_id, event_id, starts_at
  )
  insert into public.user_notifications (recipient_user_id, title, body)
  select nr.user_id, 'Recordatorio de actividad',
    '"' || e.title || '" empieza a las ' || to_char(nr.starts_at at time zone 'America/Panama', 'HH24:MI') || '.'
  from new_rows nr join public.organization_calendar_events e on e.id = nr.event_id;
  get diagnostics n = row_count;
  total := total + n;

  -- Personales
  with due as (
    select distinct pa.user_id, pa.id as event_id, occ.start_at as occurrence_start, r.code as minutes_before, pa.title
    from public.personal_activities pa
    cross join lateral unnest(pa.reminder_minutes) as r(code)
    cross join lateral (
      select pa.starts_at + case pa.repeat_rule when 'weekly' then make_interval(weeks => k) when 'monthly' then make_interval(months => k) else make_interval() end as start_at
      from generate_series(0, 300) as k where pa.repeat_rule <> 'none' or k = 0
    ) occ
    where (pa.repeat_until is null or occ.start_at <= pa.repeat_until)
      and occ.start_at > now()
      and public.reminder_fire_at(r.code, occ.start_at) <= now()
  ), new_rows as (
    insert into public.calendar_reminders_sent (user_id, source, event_id, starts_at, minutes_before)
    select d.user_id, 'personal', d.event_id, d.occurrence_start, d.minutes_before from due d
    on conflict do nothing
    returning user_id, event_id, starts_at
  )
  insert into public.user_notifications (recipient_user_id, title, body)
  select nr.user_id, 'Recordatorio de actividad',
    '"' || pa.title || '" empieza a las ' || to_char(nr.starts_at at time zone 'America/Panama', 'HH24:MI') || '.'
  from new_rows nr join public.personal_activities pa on pa.id = nr.event_id;
  get diagnostics n = row_count;
  total := total + n;

  return total;
end;
$$;

-- Valores por defecto de recordatorios (Mi perfil → Conexiones → Avisos).
-- Forma: {"general": [códigos], "entrenamiento": [...], "partido": [...], "reunion": [...], "otro": [...]}.
alter table public.account_preferences add column if not exists reminder_defaults jsonb not null default '{}'::jsonb;
