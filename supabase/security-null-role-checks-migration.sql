-- AthlonX: seguridad · permisos que fallaban con NULL (auditoría del 2026-12-01).
-- `x not in (...)` es NULL cuando x es NULL, y `if NULL` no entra al raise: quien no era miembro del equipo
-- (o no era staff del panel) pasaba la comprobación. Se cambia a coalesce(x, '') not in (...).
-- Parte de la definición vigente de cada función y solo cambia esa condición. Idempotente.

CREATE OR REPLACE FUNCTION public.calendar_grant_event_edit(p_event uuid, p_user uuid, p_granted boolean)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_team uuid;
  v_role text;
begin
  select e.team_id into v_team from public.team_calendar_events e where e.id = p_event;
  if v_team is null then raise exception 'El evento no existe.'; end if;
  v_role := public.calendar_team_role(v_team);
  if coalesce(v_role, '') not in ('owner', 'directivo', 'entrenador') then
    raise exception 'Solo el coach o el directivo otorgan permisos sobre eventos.';
  end if;
  if p_granted and not public.platform_team_feature(v_team, 'permisos_evento') then
    raise exception 'Los permisos de edición por evento son parte del plan Pro del equipo.';
  end if;
  if p_granted then
    insert into public.calendar_event_grants (event_id, user_id, can_edit, granted_by)
    values (p_event, p_user, true, auth.uid())
    on conflict (event_id, user_id) do update set can_edit = true, granted_by = auth.uid();
  else
    delete from public.calendar_event_grants where event_id = p_event and user_id = p_user;
  end if;
end;
$function$;

CREATE OR REPLACE FUNCTION public.calendar_team_attendance(p_event_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_team uuid;
begin
  select e.team_id into v_team from public.team_calendar_events e where e.id = p_event_id;
  if v_team is null then
    raise exception 'El evento no existe.';
  end if;
  if coalesce(public.calendar_team_role(v_team), '') not in ('owner', 'directivo', 'entrenador') then
    raise exception 'Solo el coach o el directivo ven la asistencia.';
  end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object('user_id', a.user_id, 'name', coalesce(p.full_name, 'Jugador'), 'response', a.response)
      order by p.full_name)
    from public.calendar_attendance a
    left join public.profiles p on p.id = a.user_id
    where a.source = 'team' and a.event_id = p_event_id
  ), '[]'::jsonb);
end;
$function$;

CREATE OR REPLACE FUNCTION public.calendar_team_attendance_report(p_team uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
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
        (select count(*) from public.team_calendar_events e where e.team_id = p_team) as eventos
      from public.team_user_memberships m
      left join public.profiles p on p.id = m.user_id
      left join public.team_calendar_events e on e.team_id = p_team
      left join public.calendar_attendance a on a.source = 'team' and a.event_id = e.id and a.user_id = m.user_id
      where m.team_id = p_team and m.status = 'active' and m.role = 'atleta'
      group by m.user_id, p.full_name
    ) r
  ), '[]'::jsonb);
end;
$function$;

CREATE OR REPLACE FUNCTION public.delete_training_template(p_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_team uuid;
begin
  select team_id into v_team from public.team_training_templates where id = p_id;
  if v_team is null then return; end if;
  if coalesce(public.calendar_team_role(v_team), '') not in ('owner', 'entrenador') then
    raise exception 'No puedes borrar esta plantilla.';
  end if;
  delete from public.team_training_templates where id = p_id;
end;
$function$;

CREATE OR REPLACE FUNCTION public.platform_grant_permission(p_user uuid, p_permission text, p_granted boolean)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  caller text := public.platform_role();
  target_role text;
begin
  if coalesce(caller, '') not in ('propietario', 'administrador') then
    raise exception 'Solo el propietario o un administrador asignan permisos.';
  end if;
  select s.role into target_role from public.platform_staff s where s.user_id = p_user;
  if target_role is distinct from 'colaborador' then
    raise exception 'Solo se asignan permisos a colaboradores.';
  end if;

  if p_granted then
    insert into public.platform_staff_permissions (user_id, permission, granted_by)
    values (p_user, p_permission, auth.uid())
    on conflict (user_id, permission) do nothing;
  else
    delete from public.platform_staff_permissions where user_id = p_user and permission = p_permission;
  end if;
end;
$function$;

CREATE OR REPLACE FUNCTION public.platform_list_staff()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if coalesce(public.platform_role(), '') not in ('propietario', 'administrador') then
    raise exception 'Solo el propietario o un administrador ven el equipo del panel.';
  end if;

  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'user_id', s.user_id,
      'role', s.role,
      'is_active', s.is_active,
      'email', u.email,
      'name', coalesce(p.full_name, u.email),
      'created_at', s.created_at,
      'created_by_name', coalesce(cp.full_name, 'Sistema'),
      'permissions', coalesce(
        (select jsonb_agg(x.permission order by x.permission) from public.platform_staff_permissions x where x.user_id = s.user_id),
        '[]'::jsonb)
    ) order by case s.role when 'propietario' then 1 when 'administrador' then 2 else 3 end, s.created_at)
    from public.platform_staff s
    join auth.users u on u.id = s.user_id
    left join public.profiles p on p.id = s.user_id
    left join public.profiles cp on cp.id = s.created_by
  ), '[]'::jsonb);
end;
$function$;

CREATE OR REPLACE FUNCTION public.save_training_session(p_team uuid, p_titulo text, p_inicia timestamp with time zone DEFAULT NULL::timestamp with time zone, p_division uuid DEFAULT NULL::uuid, p_notas text DEFAULT NULL::text, p_ejercicios jsonb DEFAULT NULL::jsonb, p_evento uuid DEFAULT NULL::uuid, p_fecha date DEFAULT NULL::date, p_plan_path text DEFAULT NULL::text, p_plan_mime text DEFAULT NULL::text, p_plan_nombre text DEFAULT NULL::text, p_sesion uuid DEFAULT NULL::uuid)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_id uuid := p_sesion;
  v_inicia timestamptz := p_inicia;
  v_fecha date := p_fecha;
  q jsonb;
  i integer := 0;
begin
  if coalesce(public.calendar_team_role(p_team), '') not in ('owner', 'entrenador') then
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
$function$;

CREATE OR REPLACE FUNCTION public.save_training_template(p_team uuid, p_nombre text, p_ejercicios jsonb DEFAULT NULL::jsonb, p_plan_path text DEFAULT NULL::text, p_plan_mime text DEFAULT NULL::text, p_plan_nombre text DEFAULT NULL::text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_id uuid;
  v_ejercicios jsonb := coalesce(p_ejercicios, '[]'::jsonb);
begin
  if coalesce(public.calendar_team_role(p_team), '') not in ('owner', 'entrenador') then
    raise exception 'Solo el entrenador o el owner del equipo puede guardar plantillas.';
  end if;
  if coalesce(trim(p_nombre), '') = '' then raise exception 'Ponle un nombre a la plantilla.'; end if;
  if p_plan_path is null and jsonb_array_length(v_ejercicios) = 0 then
    raise exception 'La plantilla necesita ejercicios o un documento.';
  end if;
  if p_plan_path is not null then v_ejercicios := '[]'::jsonb; end if;

  insert into public.team_training_templates (team_id, name, exercises, created_by, plan_path, plan_mime, plan_nombre)
  values (p_team, trim(p_nombre), v_ejercicios, auth.uid(), p_plan_path, p_plan_mime, p_plan_nombre)
  returning id into v_id;
  return v_id;
end;
$function$;
