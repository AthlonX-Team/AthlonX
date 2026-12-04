-- AthlonX: los directivos también dan y quitan el permiso de pasar lista (pedido por Edwin el 2026-12-04).
-- Antes solo la cuenta del equipo y los entrenadores. Parte de la definición vigente de cada función. Idempotente.

CREATE OR REPLACE FUNCTION public.team_can_grant_attendance(p_team uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select coalesce(public.calendar_team_role(p_team), '') in ('owner', 'directivo', 'entrenador')
      or public.platform_can_manage_account('equipo', p_team);
$function$;

CREATE OR REPLACE FUNCTION public.team_grant_attendance(p_team uuid, p_user uuid, p_division uuid)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_id uuid;
begin
  if not public.team_can_grant_attendance(p_team) then raise exception 'Solo la cuenta del equipo, un directivo o un entrenador pueden dar este permiso.'; end if;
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
$function$;

CREATE OR REPLACE FUNCTION public.team_revoke_attendance(p_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_team uuid;
begin
  select team_id into v_team from public.team_attendance_takers where id = p_id;
  if v_team is null then return; end if;
  if not public.team_can_grant_attendance(v_team) then raise exception 'Solo la cuenta del equipo, un directivo o un entrenador pueden quitar este permiso.'; end if;
  delete from public.team_attendance_takers where id = p_id;
end;
$function$;
