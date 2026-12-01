-- AthlonX: los tesoreros tienen que ser staff del equipo (pedido por Edwin el 2026-12-01).
-- 1. Solo se da el permiso a una persona con rol staff activo en el equipo (lo sigue dando el dueño o un directivo).
-- 2. Si deja de ser staff (cambia de rol, se desactiva o sale del equipo), pierde el permiso de tesorero.
-- 3. Se quitan los tesoreros actuales que no son staff.
-- Idempotente.

create or replace function public.team_is_active_staff(p_team uuid, p_user uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.team_user_memberships m
    where m.team_id = p_team and m.user_id = p_user and m.role = 'staff' and m.status = 'active'
  );
$$;
revoke all on function public.team_is_active_staff(uuid, uuid) from public, anon;
grant execute on function public.team_is_active_staff(uuid, uuid) to authenticated;

drop policy if exists "Treasurers manage" on public.team_treasurers;
create policy "Treasurers manage" on public.team_treasurers for insert
  with check (public.team_is_manager(team_id) and public.team_is_active_staff(team_id, user_id));

delete from public.team_treasurers t where not public.team_is_active_staff(t.team_id, t.user_id);

create or replace function public.drop_treasurer_without_staff()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.team_is_active_staff(old.team_id, old.user_id) then
    delete from public.team_treasurers t where t.team_id = old.team_id and t.user_id = old.user_id;
  end if;
  return null;
end;
$$;
revoke all on function public.drop_treasurer_without_staff() from public, anon, authenticated;

drop trigger if exists drop_treasurer_without_staff on public.team_user_memberships;
create trigger drop_treasurer_without_staff
  after update of role, status or delete on public.team_user_memberships
  for each row execute function public.drop_treasurer_without_staff();
