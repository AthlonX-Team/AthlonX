-- Equipos de organización solo por invitación (pedido de Edwin, 2026-11-26).
-- Las organizaciones ya no crean equipos propios: invitan equipos existentes, que aceptan y los siguen
-- administrando ellos. Al aceptar, el equipo queda en teams.organization_id y aparece en la jerarquía.
-- Límite: Free 1 equipo afiliado, Pro 3 (las invitaciones pendientes cuentan).
-- Depende de: plans, teams, affiliation_requests, create_affiliation_request (10 parámetros),
-- notify_affiliation_request, org_create_team, platform_org_limit, is_organization_manager. Idempotente.

-- 1) Límites y textos de los planes de organización.
update public.plans set limits = limits || jsonb_build_object('equipos_afiliados', 1, 'equipos_propios', 0) where code = 'org_free';
update public.plans set limits = limits || jsonb_build_object('equipos_afiliados', 3, 'equipos_propios', 0) where code = 'org_pro';
update public.plans p set features = (
  select jsonb_agg(case x.f
    when 'Hasta 3 equipos afiliados y 3 equipos propios' then '1 equipo afiliado por invitación'
    when 'Hasta 15 equipos afiliados y 15 equipos propios' then 'Hasta 3 equipos afiliados por invitación'
    else x.f end order by x.ord)
  from jsonb_array_elements_text(p.features) with ordinality as x(f, ord)
) where p.code in ('org_free', 'org_pro');

-- 2) Sin equipos creados por la organización.
create or replace function public.org_create_team(p_org uuid, p_name text, p_discipline uuid, p_city text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
begin
  raise exception 'Las organizaciones no crean equipos: invita un equipo y él mismo lo administra.';
end;
$$;

drop policy if exists "Organization managers can create teams" on public.teams;
-- Un equipo nace sin organización; se une a una solo al aceptar su invitación.
drop policy if exists "Directivos can create teams" on public.teams;
create policy "Directivos can create teams" on public.teams for insert to authenticated
  with check (has_user_role('directivo'::text) and organization_id is null);

-- 3) Invitar equipos: una pendiente por equipo y respetando el límite del plan.
CREATE OR REPLACE FUNCTION public.create_affiliation_request(p_target_user_id uuid DEFAULT NULL::uuid, p_target_organization_id uuid DEFAULT NULL::uuid, p_source_organization_id uuid DEFAULT NULL::uuid, p_source_team_id uuid DEFAULT NULL::uuid, p_role text DEFAULT NULL::text, p_role_label text DEFAULT NULL::text, p_relationship_type text DEFAULT NULL::text, p_discipline_id uuid DEFAULT NULL::uuid, p_modality_id uuid DEFAULT NULL::uuid, p_target_team_id uuid DEFAULT NULL::uuid)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_request_id uuid;
  v_limit integer;
begin
  if (p_source_organization_id is null) = (p_source_team_id is null) then
    raise exception 'Debes indicar una organizacion o un equipo de origen';
  end if;

  if (p_target_user_id is not null)::integer
     + (p_target_organization_id is not null)::integer
     + (p_target_team_id is not null)::integer <> 1 then
    raise exception 'Debes indicar una sola cuenta de destino';
  end if;

  if p_source_organization_id is not null and not public.is_organization_manager(p_source_organization_id) then
    raise exception 'No tienes permisos para enviar solicitudes desde esta organizacion';
  end if;

  if p_source_team_id is not null and not exists (
    select 1 from public.team_user_memberships m
    where m.team_id = p_source_team_id and m.user_id = auth.uid()
      and m.role in ('owner', 'directivo') and m.status = 'active'
  ) then
    raise exception 'No tienes permisos para enviar solicitudes desde este equipo';
  end if;

  if p_target_user_id is not null and p_role not in ('atleta', 'entrenador', 'staff', 'directivo') then
    raise exception 'El rol de la persona no es valido';
  end if;

  if p_target_team_id is not null then
    if p_source_organization_id is null then
      raise exception 'Solo una organizacion puede invitar un equipo';
    end if;
    if not exists (
      select 1 from public.teams t
      where t.id = p_target_team_id
        and t.is_public = true
        and (t.organization_id is null or t.organization_id = p_source_organization_id)
    ) then
      raise exception 'El equipo no esta disponible para vinculacion';
    end if;
    -- Una invitación pendiente por equipo.
    if exists (select 1 from public.affiliation_requests r where r.source_organization_id = p_source_organization_id
               and r.target_team_id = p_target_team_id and r.status = 'pending') then
      raise exception 'Ya enviaste una invitación a este equipo. Espera su respuesta o cancélala.';
    end if;
    -- Límite del plan: los equipos afiliados más las invitaciones pendientes no pueden pasar del límite.
    v_limit := public.platform_org_limit(p_source_organization_id, 'equipos_afiliados');
    if v_limit is not null and (
      (select count(*) from public.teams t where t.organization_id = p_source_organization_id and t.temporary_tournament_id is null)
      + (select count(*) from public.affiliation_requests r where r.source_organization_id = p_source_organization_id
         and r.target_team_id is not null and r.status = 'pending')
    ) >= v_limit then
      raise exception 'Tu plan permite % % (contando las invitaciones pendientes). Mejora el plan para invitar más.',
        v_limit, case when v_limit = 1 then 'equipo' else 'equipos' end;
    end if;
  end if;

  if p_target_organization_id is not null and p_relationship_type not in ('supervisa', 'reconoce', 'afiliada_a', 'avala', 'coordina') then
    raise exception 'El tipo de relacion institucional no es valido';
  end if;

  insert into public.affiliation_requests (
    source_organization_id, source_team_id, target_user_id, target_organization_id, target_team_id,
    role, role_label, relationship_type, discipline_id, modality_id, created_by
  ) values (
    p_source_organization_id, p_source_team_id, p_target_user_id, p_target_organization_id, p_target_team_id,
    p_role, nullif(trim(p_role_label), ''), p_relationship_type, p_discipline_id, p_modality_id, auth.uid()
  ) returning id into v_request_id;

  return v_request_id;
end;
$function$;

-- 4) Texto de la notificación que recibe el equipo invitado.
CREATE OR REPLACE FUNCTION public.notify_affiliation_request()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  source_name text;
  role_name text;
begin
  select coalesce(
    (select team.name from public.teams team where team.id = new.source_team_id),
    (select organization.name from public.organizations organization where organization.id = new.source_organization_id),
    'Una entidad deportiva'
  )
  into source_name;

  role_name := coalesce(nullif(trim(new.role_label), ''), initcap(replace(coalesce(new.role, 'participacion'), '_', ' ')));

  if new.target_user_id is not null then
    insert into public.user_notifications (recipient_user_id, affiliation_request_id, title, body)
    values (
      new.target_user_id,
      new.id,
      case when new.source_team_id is not null then 'Invitacion a equipo' else 'Invitacion a organizacion' end,
      source_name || case
        when new.source_team_id is not null then ' te invita a formar parte de su equipo como ' || role_name || '.'
        else ' te invita a formar parte de su organizacion como ' || role_name || '.'
      end || ' Revisa la invitacion para aceptarla o rechazarla.'
    );
  elsif new.target_team_id is not null then
    insert into public.user_notifications (recipient_user_id, affiliation_request_id, title, body)
    select distinct membership.user_id,
      new.id,
      'Invitacion para tu equipo',
      source_name || ' invita a tu equipo a formar parte de su organización. Si aceptas, tu equipo aparecerá en su jerarquía y lo seguirás administrando tú.'
    from public.team_user_memberships membership
    where membership.team_id = new.target_team_id
      and membership.role in ('owner', 'directivo')
      and membership.status = 'active'
      and membership.user_id is not null;
  else
    insert into public.user_notifications (recipient_user_id, affiliation_request_id, title, body)
    select membership.user_id,
      new.id,
      'Nueva relacion institucional',
      source_name || ' propone una relacion de ' || replace(coalesce(new.relationship_type, 'colaboracion'), '_', ' ') || ' con tu organizacion.'
    from public.organization_members membership
    where membership.organization_id = new.target_organization_id
      and membership.role in ('owner', 'directivo')
      and membership.status = 'active'
      and membership.user_id is not null;
  end if;
  return new;
end;
$function$;

-- 5) Invitaciones pendientes de la organización (la tabla no se lee directo desde la app) y cancelarlas.
create or replace function public.org_team_invitations(p_org uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if not public.is_organization_manager(p_org) then raise exception 'Solo quien gestiona la organización ve sus invitaciones.'; end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object('id', r.id, 'team_id', t.id, 'team_name', t.name, 'logo_url', t.logo_url,
      'athlonx_code', t.athlonx_code, 'created_at', r.created_at) order by r.created_at desc)
    from public.affiliation_requests r join public.teams t on t.id = r.target_team_id
    where r.source_organization_id = p_org and r.status = 'pending'
  ), '[]'::jsonb);
end;
$$;
revoke all on function public.org_team_invitations(uuid) from public, anon;
grant execute on function public.org_team_invitations(uuid) to authenticated;

create or replace function public.org_cancel_team_invitation(p_request uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare v_org uuid;
begin
  select source_organization_id into v_org from public.affiliation_requests
  where id = p_request and target_team_id is not null and status = 'pending' for update;
  if v_org is null then raise exception 'La invitación ya no está pendiente.'; end if;
  if not public.is_organization_manager(v_org) then raise exception 'Solo quien gestiona la organización cancela sus invitaciones.'; end if;
  update public.affiliation_requests set status = 'revoked', responded_by = auth.uid(), responded_at = now() where id = p_request;
  delete from public.user_notifications where affiliation_request_id = p_request and read_at is null;
end;
$$;
revoke all on function public.org_cancel_team_invitation(uuid) from public, anon;
grant execute on function public.org_cancel_team_invitation(uuid) to authenticated;
