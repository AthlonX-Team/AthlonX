-- Quitar a un jugador del equipo de una sola vez.
-- Antes había dos pasos separados: remove_team_player_from_division borraba solo la fila de la plantilla
-- (team_players) y dejaba la membresía de atleta; la persona reaparecía sin dorsal ni posición y hacía falta
-- quitarla otra vez con remove_team_member_role_from_division. Además la ficha del jugador (players) conservaba
-- el dorsal y la posición, y al volver a unirse reaparecían.
-- Depende de: team_players, team_user_memberships, players.
-- Idempotente: se puede ejecutar varias veces.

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

  -- La fila de la plantilla y las membresías de atleta, juntas.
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

  -- El dorsal y la posición están en la ficha de la persona, no en el equipo: solo se borran
  -- si ya no está en ninguna otra plantilla. Los jugadores temporales de torneo no se tocan.
  if v_player is not null and not exists (select 1 from public.team_players where player_id = v_player) then
    update public.players
    set shirt_number = null, position = null
    where id = v_player and temporary_tournament_id is null;
  end if;
end;
$$;

revoke all on function public.remove_team_athlete(uuid, uuid, uuid) from public, anon;
grant execute on function public.remove_team_athlete(uuid, uuid, uuid) to authenticated;
