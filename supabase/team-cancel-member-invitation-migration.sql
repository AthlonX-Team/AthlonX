-- Cancelar una invitación pendiente al cuerpo técnico, directiva o plantilla de un equipo.
-- Depende de: affiliation_requests (identity-affiliations-migration.sql), team_user_memberships,
-- user_notifications (columna affiliation_request_id).
-- Idempotente: se puede ejecutar varias veces.

create or replace function public.team_cancel_member_invitation(p_request uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_team uuid;
begin
  select source_team_id into v_team
  from public.affiliation_requests
  where id = p_request and source_team_id is not null and status = 'pending'
  for update;

  if v_team is null then
    raise exception 'La invitación ya no está pendiente.';
  end if;

  if not exists (
    select 1
    from public.team_user_memberships membership
    where membership.team_id = v_team
      and membership.user_id = auth.uid()
      and membership.role in ('owner', 'directivo')
      and membership.status = 'active'
  ) then
    raise exception 'No tienes permisos para administrar este equipo';
  end if;

  update public.affiliation_requests
  set status = 'revoked', responded_by = auth.uid(), responded_at = now()
  where id = p_request;

  delete from public.user_notifications
  where affiliation_request_id = p_request and read_at is null;
end;
$$;

revoke all on function public.team_cancel_member_invitation(uuid) from public, anon;
grant execute on function public.team_cancel_member_invitation(uuid) to authenticated;
