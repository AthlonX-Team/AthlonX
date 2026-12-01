-- Un jugador es a la vez una fila de plantilla (team_players) y una membresía de atleta (team_user_memberships),
-- y la ficha de la persona (players) guarda su dorsal y su posición. Hasta ahora, quitar una de las dos dejaba la
-- otra: la persona reaparecía sin dorsal ni posición y sin poder editarla, seguía viendo el equipo en su cuenta, y al
-- volver a unirse recuperaba el dorsal y la posición de antes.
-- Esta migración mantiene las dos en sincronía sin importar por dónde se quite (quitar del equipo, cambiar el rol de
-- atleta por otro en "Editar rol y cargo", o las funciones antiguas):
--   * al borrar o cambiar la membresía de atleta se borra la fila de plantilla;
--   * al borrar la fila de plantilla se borra la membresía de atleta;
--   * si la persona ya no está en ninguna plantilla, se limpian su dorsal y su posición.
-- Depende de: team_players, team_user_memberships, players.
-- Idempotente: se puede ejecutar varias veces.

-- Limpia el dorsal y la posición de la ficha si la persona ya no está en ninguna plantilla.
-- Los jugadores temporales de torneo no se tocan. Solo la usan las funciones de esta migración.
create or replace function public.reset_player_jersey_if_free(p_player uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_player is null then return; end if;
  if not exists (select 1 from public.team_players where player_id = p_player) then
    update public.players
    set shirt_number = null, position = null
    where id = p_player
      and temporary_tournament_id is null
      and (shirt_number is not null or position is not null);
  end if;
end;
$$;

revoke all on function public.reset_player_jersey_if_free(uuid) from public, anon, authenticated;

-- Se fue la membresía de atleta (borrada, o cambiada a otro rol): se va también la fila de plantilla.
create or replace function public.sync_roster_after_athlete_membership_gone()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_player uuid;
begin
  if old.role <> 'atleta' then return old; end if;
  -- Si le queda otra membresía de atleta en el equipo (otra división), sigue en la plantilla.
  if exists (
    select 1 from public.team_user_memberships m
    where m.team_id = old.team_id and m.user_id = old.user_id and m.role = 'atleta' and m.id <> old.id
  ) then
    return old;
  end if;
  select id into v_player from public.players where user_id = old.user_id;
  delete from public.team_players where team_id = old.team_id and player_id = v_player;
  perform public.reset_player_jersey_if_free(v_player);
  return old;
end;
$$;

-- Se fue la fila de plantilla: se van también las membresías de atleta de esa persona en el equipo.
create or replace function public.sync_membership_after_roster_row_gone()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.reset_player_jersey_if_free(old.player_id);
  delete from public.team_user_memberships m
  using public.players p
  where p.id = old.player_id
    and p.user_id is not null
    and m.team_id = old.team_id
    and m.user_id = p.user_id
    and m.role = 'atleta';
  return old;
end;
$$;

drop trigger if exists on_athlete_membership_removed on public.team_user_memberships;
create trigger on_athlete_membership_removed
  after delete on public.team_user_memberships
  for each row when (old.role = 'atleta')
  execute function public.sync_roster_after_athlete_membership_gone();

drop trigger if exists on_athlete_membership_role_changed on public.team_user_memberships;
create trigger on_athlete_membership_role_changed
  after update of role on public.team_user_memberships
  for each row when (old.role = 'atleta' and new.role <> 'atleta')
  execute function public.sync_roster_after_athlete_membership_gone();

drop trigger if exists on_team_player_removed on public.team_players;
create trigger on_team_player_removed
  after delete on public.team_players
  for each row
  execute function public.sync_membership_after_roster_row_gone();

-- Quitar a un jugador del equipo en un solo paso. Con los disparadores de arriba bastaría con borrar una de las dos
-- cosas, pero esta función también limpia el caso a medias que ya exista (membresía sin fila de plantilla).
create or replace function public.remove_team_athlete(
  p_team_id uuid,
  p_user_id uuid default null,
  p_player_id uuid default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := p_user_id;
  v_player uuid := p_player_id;
  v_plantilla integer := 0;
  v_membresias integer := 0;
begin
  if not exists (
    select 1
    from public.team_user_memberships manager
    where manager.team_id = p_team_id
      and manager.user_id = auth.uid()
      and manager.role in ('owner', 'directivo')
      and manager.status = 'active'
  ) then
    raise exception 'No tienes permisos para editar este equipo';
  end if;

  if v_user is null and v_player is null then
    raise exception 'Falta indicar a la persona.';
  end if;
  if v_player is null then
    select id into v_player from public.players where user_id = v_user;
  end if;
  if v_user is null then
    select user_id into v_user from public.players where id = v_player;
  end if;

  if v_player is not null then
    delete from public.team_players where team_id = p_team_id and player_id = v_player;
    get diagnostics v_plantilla = row_count;
  end if;
  if v_user is not null then
    delete from public.team_user_memberships where team_id = p_team_id and user_id = v_user and role = 'atleta';
    get diagnostics v_membresias = row_count;
  end if;

  if v_plantilla = 0 and v_membresias = 0 then
    raise exception 'La persona no pertenece a la plantilla del equipo';
  end if;

  perform public.reset_player_jersey_if_free(v_player);
end;
$$;

revoke all on function public.remove_team_athlete(uuid, uuid, uuid) from public, anon;
grant execute on function public.remove_team_athlete(uuid, uuid, uuid) to authenticated;

-- Las funciones de disparador no se llaman desde la aplicación: se quita el permiso que PostgreSQL da por defecto.
revoke all on function public.sync_roster_after_athlete_membership_gone() from public, anon, authenticated;
revoke all on function public.sync_membership_after_roster_row_gone() from public, anon, authenticated;
