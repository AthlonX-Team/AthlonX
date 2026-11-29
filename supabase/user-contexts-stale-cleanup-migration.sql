-- Mantener user_contexts sincronizado cuando se quita o se cambia un rol de equipo.
-- Antes solo se sincronizaba al insertar o actualizar una membresía: al borrar un rol, o cambiarlo por otro,
-- el contexto anterior seguía activo y la pantalla trataba a la persona con el rol que ya no tiene.
-- Depende de: team_user_memberships, user_contexts, sync_user_context_from_team().
-- Idempotente: se puede ejecutar varias veces.

create or replace function public.remove_stale_user_context_from_team()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_role text;
begin
  v_role := case when old.role = 'owner' then 'directivo' else old.role end;
  if v_role not in ('atleta', 'entrenador', 'staff', 'directivo') then
    return old;
  end if;

  -- Una persona puede tener el mismo rol en varias divisiones: el contexto solo se borra si no queda ninguna.
  if not exists (
    select 1
    from public.team_user_memberships membership
    where membership.team_id = old.team_id
      and membership.user_id = old.user_id
      and case when membership.role = 'owner' then 'directivo' else membership.role end = v_role
  ) then
    delete from public.user_contexts
    where user_id = old.user_id
      and context_type = 'team'
      and team_id = old.team_id
      and role = v_role;
  end if;
  return old;
end;
$$;

drop trigger if exists on_team_membership_context_removed on public.team_user_memberships;
create trigger on_team_membership_context_removed
  after delete on public.team_user_memberships
  for each row execute function public.remove_stale_user_context_from_team();

drop trigger if exists on_team_membership_role_changed on public.team_user_memberships;
create trigger on_team_membership_role_changed
  after update of role on public.team_user_memberships
  for each row when (old.role is distinct from new.role)
  execute function public.remove_stale_user_context_from_team();

-- Limpieza única: contextos de equipo sin una membresía que los respalde.
delete from public.user_contexts context
where context.context_type = 'team'
  and context.team_id is not null
  and not exists (
    select 1
    from public.team_user_memberships membership
    where membership.team_id = context.team_id
      and membership.user_id = context.user_id
      and case when membership.role = 'owner' then 'directivo' else membership.role end = context.role
  );
