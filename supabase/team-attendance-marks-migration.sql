-- AthlonX: pasar lista (asistencia real), solo Equipo Pro. Pedido por Edwin el 2026-12-04; diseño en Figma, página ASISTENCIA.
-- 1. Cuatro estados por jugador y por fecha del evento: presente, ausente, tarde y justificado (con nota opcional).
--    Las marcas se guardan por repetición (occurrence_start): un entrenamiento semanal tiene una lista por semana.
-- 2. Siempre pueden pasar lista la cuenta del equipo (owner), los directivos y los entrenadores. La cuenta del equipo y los
--    entrenadores pueden dar el permiso a otra persona activa del equipo, para todo el equipo o para una división.
-- 3. Plazo: desde 1 hora antes del inicio hasta 2 días después del fin. Pasado el plazo solo corrige la cuenta del equipo.
-- 4. El reporte de asistencia suma la asistencia real cuando existe.
-- Las tablas no tienen acceso directo: todo pasa por funciones security definer que comprueban permiso y plan. Idempotente.
-- Depende de: team_calendar_events, team_user_memberships, calendar_attendance, calendar_team_role,
-- platform_team_feature, platform_can_manage_account, calendar_current_plan.

-- Clave del plan: solo Equipo Pro.
update public.plans set feature_flags = feature_flags || '{"pasar_lista": true}'::jsonb where code = 'team_pro';
update public.plans set feature_flags = feature_flags || '{"pasar_lista": false}'::jsonb where code = 'team_free';

create table if not exists public.team_attendance_takers (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references public.teams(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  division_id uuid references public.team_division_catalog(id) on delete cascade,
  granted_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
create unique index if not exists team_attendance_takers_unique
  on public.team_attendance_takers (team_id, user_id, coalesce(division_id, '00000000-0000-0000-0000-000000000000'::uuid));

create table if not exists public.team_attendance_marks (
  event_id uuid not null references public.team_calendar_events(id) on delete cascade,
  occurrence_start timestamptz not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  status text not null check (status in ('presente', 'ausente', 'tarde', 'justificado')),
  note text check (note is null or char_length(note) <= 200),
  marked_by uuid references auth.users(id) on delete set null,
  marked_at timestamptz not null default now(),
  primary key (event_id, occurrence_start, user_id)
);
create index if not exists team_attendance_marks_user on public.team_attendance_marks (user_id);

alter table public.team_attendance_takers enable row level security;
alter table public.team_attendance_marks enable row level security;
revoke all on public.team_attendance_takers from public, anon, authenticated;
revoke all on public.team_attendance_marks from public, anon, authenticated;
grant select, insert, update, delete on public.team_attendance_takers, public.team_attendance_marks to service_role;

-- ¿Es p_start una fecha real del evento? Misma regla que el calendario: el inicio, o repeticiones semanales o mensuales.
create or replace function public.team_event_occurs_at(p_event uuid, p_start timestamptz)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.team_calendar_events e
    where e.id = p_event
      and (
        p_start = e.starts_at
        or (e.repeat_rule = 'weekly' and exists (select 1 from generate_series(1, 260) n where e.starts_at + make_interval(weeks => n) = p_start))
        or (e.repeat_rule = 'monthly' and exists (select 1 from generate_series(1, 60) n where e.starts_at + make_interval(months => n) = p_start))
      )
      and (e.repeat_rule = 'none' or e.repeat_until is null or p_start <= e.repeat_until + interval '1 day')
  );
$$;

-- La cuenta del equipo y los entrenadores dan y quitan el permiso.
create or replace function public.team_can_grant_attendance(p_team uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(public.calendar_team_role(p_team), '') in ('owner', 'entrenador')
      or public.platform_can_manage_account('equipo', p_team);
$$;

-- ¿Puede la persona actual pasar lista en este equipo (y división)? Sin revisar plan ni plazo.
create or replace function public.team_can_take_attendance(p_team uuid, p_division uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(public.calendar_team_role(p_team), '') in ('owner', 'directivo', 'entrenador')
      or public.platform_can_manage_account('equipo', p_team)
      or exists (
        select 1 from public.team_attendance_takers t
        where t.team_id = p_team and t.user_id = auth.uid()
          and (t.division_id is null or t.division_id = p_division)
          and exists (select 1 from public.team_user_memberships m where m.team_id = p_team and m.user_id = auth.uid() and m.status = 'active')
      );
$$;

-- Jugadores esperados en un evento: atletas activos según a quién va dirigido, más quien respondió o ya tiene marca.
create or replace function public.team_event_roster(p_event uuid, p_start timestamptz)
returns table (user_id uuid)
language sql
stable
security definer
set search_path = public
as $$
  select m.user_id
  from public.team_calendar_events e
  join public.team_user_memberships m on m.team_id = e.team_id
  where e.id = p_event and m.status = 'active' and m.role = 'atleta' and m.user_id is not null
    and (
      coalesce(e.audience, 'team') = 'team'
      or (e.audience = 'division' and m.division_id = e.division_id)
      or (e.audience = 'person' and m.user_id = any(coalesce(e.audience_user_ids, '{}'::uuid[])))
    )
  union
  select a.user_id from public.calendar_attendance a where a.source = 'team' and a.event_id = p_event
  union
  select k.user_id from public.team_attendance_marks k where k.event_id = p_event and k.occurrence_start = p_start;
$$;

-- Lista de un evento para quien puede pasarla. Sin permiso devuelve can_take false; sin Pro, pro false (la pantalla muestra el aviso).
create or replace function public.team_attendance_sheet(p_event uuid, p_start timestamptz)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  e public.team_calendar_events%rowtype;
  v_end timestamptz;
  v_from timestamptz;
  v_to timestamptz;
  v_owner boolean;
  v_open boolean;
begin
  select * into e from public.team_calendar_events where id = p_event;
  if e.id is null then raise exception 'El evento no existe.'; end if;
  if not public.team_can_take_attendance(e.team_id, e.division_id) then
    return jsonb_build_object('can_take', false);
  end if;
  if not public.platform_team_feature(e.team_id, 'pasar_lista') then
    return jsonb_build_object('can_take', true, 'pro', false);
  end if;
  if not public.team_event_occurs_at(p_event, p_start) then raise exception 'Esa fecha no pertenece al evento.'; end if;

  v_end := p_start + (coalesce(e.ends_at, e.starts_at) - e.starts_at);
  v_from := p_start - interval '1 hour';
  v_to := v_end + interval '2 days';
  v_open := now() between v_from and v_to;
  v_owner := coalesce(public.calendar_team_role(e.team_id), '') = 'owner' or public.platform_can_manage_account('equipo', e.team_id);

  return jsonb_build_object(
    'can_take', true,
    'pro', true,
    'window_from', v_from,
    'window_to', v_to,
    'window_open', v_open,
    'editable', v_open or (v_owner and now() >= v_from),
    'last_edit', (
      select jsonb_build_object('by', coalesce(p.full_name, 'Alguien del equipo'), 'at', k.marked_at)
      from public.team_attendance_marks k left join public.profiles p on p.id = k.marked_by
      where k.event_id = p_event and k.occurrence_start = p_start
      order by k.marked_at desc limit 1
    ),
    'players', coalesce((
      select jsonb_agg(jsonb_build_object(
        'user_id', r.user_id,
        'name', coalesce(pr.full_name, 'Jugador'),
        'avatar', pr.avatar_url,
        'shirt', pl.shirt_number,
        'position', pl.position,
        'response', a.response,
        'status', k.status,
        'note', k.note
      ) order by coalesce(pr.full_name, 'Jugador'))
      from public.team_event_roster(p_event, p_start) r
      left join public.profiles pr on pr.id = r.user_id
      left join public.players pl on pl.user_id = r.user_id
      left join public.calendar_attendance a on a.source = 'team' and a.event_id = p_event and a.user_id = r.user_id
      left join public.team_attendance_marks k on k.event_id = p_event and k.occurrence_start = p_start and k.user_id = r.user_id
    ), '[]'::jsonb)
  );
end;
$$;

-- Guarda la lista. p_marks: [{ user_id, status (o null para quitar la marca), note }]. Devuelve cuántas filas cambió.
create or replace function public.team_save_attendance(p_event uuid, p_start timestamptz, p_marks jsonb)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  e public.team_calendar_events%rowtype;
  v_owner boolean;
  v_from timestamptz;
  v_to timestamptz;
  v_item jsonb;
  v_user uuid;
  v_status text;
  v_note text;
  v_count integer := 0;
begin
  select * into e from public.team_calendar_events where id = p_event;
  if e.id is null then raise exception 'El evento no existe.'; end if;
  if not public.team_can_take_attendance(e.team_id, e.division_id) then
    raise exception 'No tienes permiso para pasar lista en este equipo.';
  end if;
  if not public.platform_team_feature(e.team_id, 'pasar_lista') then
    raise exception 'Pasar lista es parte de Equipo Pro.';
  end if;
  if not public.team_event_occurs_at(p_event, p_start) then raise exception 'Esa fecha no pertenece al evento.'; end if;
  if jsonb_typeof(p_marks) <> 'array' then raise exception 'La lista no es válida.'; end if;

  v_from := p_start - interval '1 hour';
  v_to := p_start + (coalesce(e.ends_at, e.starts_at) - e.starts_at) + interval '2 days';
  v_owner := coalesce(public.calendar_team_role(e.team_id), '') = 'owner' or public.platform_can_manage_account('equipo', e.team_id);
  if now() < v_from then raise exception 'Todavía no puedes pasar lista: se abre 1 hora antes del evento.'; end if;
  if now() > v_to and not v_owner then raise exception 'El plazo para pasar lista terminó. Solo la cuenta del equipo puede corregirla.'; end if;

  for v_item in select * from jsonb_array_elements(p_marks) loop
    v_user := (v_item ->> 'user_id')::uuid;
    v_status := nullif(v_item ->> 'status', '');
    v_note := nullif(left(trim(coalesce(v_item ->> 'note', '')), 200), '');
    if v_user is null then continue; end if;
    -- Solo jugadores de la lista de este evento.
    if not exists (select 1 from public.team_event_roster(p_event, p_start) r where r.user_id = v_user) then
      raise exception 'Uno de los jugadores no pertenece a este evento.';
    end if;
    if v_status is null then
      delete from public.team_attendance_marks where event_id = p_event and occurrence_start = p_start and user_id = v_user;
    else
      if v_status not in ('presente', 'ausente', 'tarde', 'justificado') then raise exception 'Estado de asistencia no válido.'; end if;
      insert into public.team_attendance_marks (event_id, occurrence_start, user_id, status, note, marked_by, marked_at)
      values (p_event, p_start, v_user, v_status, v_note, auth.uid(), now())
      on conflict (event_id, occurrence_start, user_id) do update
        set status = excluded.status, note = excluded.note, marked_by = excluded.marked_by, marked_at = excluded.marked_at
        where team_attendance_marks.status is distinct from excluded.status or team_attendance_marks.note is distinct from excluded.note;
    end if;
    v_count := v_count + 1;
  end loop;
  return v_count;
end;
$$;

-- Asistencia propia del jugador en una fecha del evento (o null si no se pasó lista).
create or replace function public.team_my_attendance(p_event uuid, p_start timestamptz)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select jsonb_build_object('status', k.status, 'note', k.note, 'by', coalesce(p.full_name, 'Alguien del equipo'), 'at', k.marked_at)
  from public.team_attendance_marks k
  left join public.profiles p on p.id = k.marked_by
  where k.event_id = p_event and k.occurrence_start = p_start and k.user_id = auth.uid();
$$;

-- Personas con permiso de pasar lista (para la tarjeta de Equipos y roles).
create or replace function public.team_attendance_takers_list(p_team uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if not public.team_can_take_attendance(p_team, null) and not public.team_can_grant_attendance(p_team) then
    raise exception 'No tienes acceso a los permisos de asistencia de este equipo.';
  end if;
  return jsonb_build_object(
    'can_grant', public.team_can_grant_attendance(p_team),
    'pro', public.platform_team_feature(p_team, 'pasar_lista'),
    'takers', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', t.id, 'user_id', t.user_id, 'name', coalesce(p.full_name, 'Persona del equipo'), 'avatar', p.avatar_url,
        'division_id', t.division_id, 'division_name', d.name, 'granted_by', coalesce(g.full_name, 'Cuenta del equipo'), 'created_at', t.created_at
      ) order by p.full_name)
      from public.team_attendance_takers t
      left join public.profiles p on p.id = t.user_id
      left join public.profiles g on g.id = t.granted_by
      left join public.team_division_catalog d on d.id = t.division_id
      where t.team_id = p_team
    ), '[]'::jsonb)
  );
end;
$$;

create or replace function public.team_grant_attendance(p_team uuid, p_user uuid, p_division uuid)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
begin
  if not public.team_can_grant_attendance(p_team) then raise exception 'Solo la cuenta del equipo o un entrenador pueden dar este permiso.'; end if;
  if not public.platform_team_feature(p_team, 'pasar_lista') then raise exception 'Pasar lista es parte de Equipo Pro.'; end if;
  if not exists (select 1 from public.team_user_memberships m where m.team_id = p_team and m.user_id = p_user and m.status = 'active') then
    raise exception 'Esa persona no está activa en el equipo.';
  end if;
  if p_division is not null and not exists (select 1 from public.team_user_memberships m where m.team_id = p_team and m.division_id = p_division) then
    raise exception 'Esa división no pertenece al equipo.';
  end if;
  insert into public.team_attendance_takers (team_id, user_id, division_id, granted_by)
  values (p_team, p_user, p_division, auth.uid())
  on conflict do nothing
  returning id into v_id;
  if v_id is null then raise exception 'Esa persona ya tiene ese permiso.'; end if;
  return v_id;
end;
$$;

create or replace function public.team_revoke_attendance(p_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_team uuid;
begin
  select team_id into v_team from public.team_attendance_takers where id = p_id;
  if v_team is null then return; end if;
  if not public.team_can_grant_attendance(v_team) then raise exception 'Solo la cuenta del equipo o un entrenador pueden quitar este permiso.'; end if;
  delete from public.team_attendance_takers where id = p_id;
end;
$$;

-- Reporte de asistencia: además de las respuestas, la asistencia real cuando se pasó lista.
create or replace function public.calendar_team_attendance_report(p_team uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if coalesce(public.calendar_team_role(p_team), '') not in ('owner', 'directivo', 'entrenador') then
    raise exception 'Solo el coach o el directivo ven el reporte de asistencia.';
  end if;
  if not exists (select 1 from public.calendar_current_plan() where unlimited) then
    raise exception 'El reporte de asistencia es parte del plan Pro.';
  end if;
  return coalesce((
    select jsonb_agg(row_to_json(r) order by r.name)
    from (
      select m.user_id, coalesce(p.full_name, 'Jugador') as name,
        count(*) filter (where a.response = 'voy') as confirmadas,
        count(*) filter (where a.response = 'no_voy') as ausencias,
        count(a.event_id) as respuestas,
        (select count(*) from public.team_calendar_events e where e.team_id = p_team) as eventos,
        (select count(*) from public.team_attendance_marks k join public.team_calendar_events e on e.id = k.event_id
          where e.team_id = p_team and k.user_id = m.user_id) as listas,
        (select count(*) from public.team_attendance_marks k join public.team_calendar_events e on e.id = k.event_id
          where e.team_id = p_team and k.user_id = m.user_id and k.status = 'presente') as presentes,
        (select count(*) from public.team_attendance_marks k join public.team_calendar_events e on e.id = k.event_id
          where e.team_id = p_team and k.user_id = m.user_id and k.status = 'tarde') as tardes,
        (select count(*) from public.team_attendance_marks k join public.team_calendar_events e on e.id = k.event_id
          where e.team_id = p_team and k.user_id = m.user_id and k.status = 'ausente') as ausentes,
        (select count(*) from public.team_attendance_marks k join public.team_calendar_events e on e.id = k.event_id
          where e.team_id = p_team and k.user_id = m.user_id and k.status = 'justificado') as justificadas
      from (select distinct mm.user_id from public.team_user_memberships mm where mm.team_id = p_team and mm.status = 'active' and mm.role = 'atleta') m
      left join public.profiles p on p.id = m.user_id
      left join public.team_calendar_events e on e.team_id = p_team
      left join public.calendar_attendance a on a.source = 'team' and a.event_id = e.id and a.user_id = m.user_id
      group by m.user_id, p.full_name
    ) r
  ), '[]'::jsonb);
end;
$$;

revoke all on function public.team_event_occurs_at(uuid, timestamptz) from public, anon;
revoke all on function public.team_can_grant_attendance(uuid) from public, anon;
revoke all on function public.team_can_take_attendance(uuid, uuid) from public, anon;
revoke all on function public.team_event_roster(uuid, timestamptz) from public, anon, authenticated;
revoke all on function public.team_attendance_sheet(uuid, timestamptz) from public, anon;
revoke all on function public.team_save_attendance(uuid, timestamptz, jsonb) from public, anon;
revoke all on function public.team_my_attendance(uuid, timestamptz) from public, anon;
revoke all on function public.team_attendance_takers_list(uuid) from public, anon;
revoke all on function public.team_grant_attendance(uuid, uuid, uuid) from public, anon;
revoke all on function public.team_revoke_attendance(uuid) from public, anon;
grant execute on function public.team_event_occurs_at(uuid, timestamptz) to authenticated;
grant execute on function public.team_can_grant_attendance(uuid) to authenticated;
grant execute on function public.team_can_take_attendance(uuid, uuid) to authenticated;
grant execute on function public.team_attendance_sheet(uuid, timestamptz) to authenticated;
grant execute on function public.team_save_attendance(uuid, timestamptz, jsonb) to authenticated;
grant execute on function public.team_my_attendance(uuid, timestamptz) to authenticated;
grant execute on function public.team_attendance_takers_list(uuid) to authenticated;
grant execute on function public.team_grant_attendance(uuid, uuid, uuid) to authenticated;
grant execute on function public.team_revoke_attendance(uuid) to authenticated;
