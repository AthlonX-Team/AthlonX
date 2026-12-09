-- Edición de equipos y jugadores temporales desde la plantilla del torneo rápido.
begin;

create or replace function public.update_quick_tournament_team(
  p_tournament_id uuid, p_team_id uuid, p_name text, p_logo_url text, p_phone text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_name text := nullif(btrim(p_name), '');
begin
  if v_name is null then
    raise exception 'Escribe el nombre del equipo.';
  end if;

  perform 1 from public.tournaments tournament
  where tournament.id = p_tournament_id
    and tournament.is_quick
    and tournament.created_by = auth.uid()
  for no key update;
  if not found then
    raise exception 'No puedes editar los equipos de este torneo.';
  end if;

  if exists (
    select 1
    from public.tournament_teams current_entry
    join public.tournament_teams other_entry on other_entry.tournament_id = current_entry.tournament_id
      and other_entry.division_id = current_entry.division_id and other_entry.team_id <> current_entry.team_id
    join public.teams other_team on other_team.id = other_entry.team_id
    where current_entry.tournament_id = p_tournament_id and current_entry.team_id = p_team_id
      and not other_team.is_official and lower(btrim(other_team.name)) = lower(v_name)
  ) then
    raise exception 'Ya existe un equipo temporal con ese nombre en esta división.';
  end if;

  update public.teams team
  set name = v_name, logo_url = nullif(btrim(p_logo_url), ''), contact_phone = nullif(btrim(p_phone), '')
  where team.id = p_team_id
    and not team.is_official
    and team.temporary_tournament_id = p_tournament_id
    and exists (
      select 1 from public.tournament_teams entry
      where entry.tournament_id = p_tournament_id and entry.team_id = team.id
    );
  if not found then
    raise exception 'El equipo temporal ya no está inscrito en este torneo.';
  end if;
end;
$$;

create or replace function public.update_quick_tournament_player(
  p_tournament_id uuid, p_team_id uuid, p_player_id uuid, p_name text, p_shirt_number integer, p_position text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_name text := nullif(btrim(p_name), '');
begin
  if v_name is null then
    raise exception 'Escribe el nombre del jugador.';
  end if;
  if p_shirt_number < 0 or p_shirt_number > 99 then
    raise exception 'El dorsal debe estar entre 0 y 99.';
  end if;

  update public.players player
  set full_name = v_name, shirt_number = p_shirt_number, position = nullif(btrim(p_position), '')
  where player.id = p_player_id
    and not player.is_official
    and player.claimed_player_id is null
    and player.temporary_tournament_id = p_tournament_id
    and exists (
      select 1
      from public.tournaments tournament
      join public.tournament_teams entry on entry.tournament_id = tournament.id
      join public.team_players member on member.team_id = entry.team_id
      where tournament.id = p_tournament_id and tournament.is_quick and tournament.created_by = auth.uid()
        and entry.team_id = p_team_id and member.player_id = player.id
    );
  if not found then
    raise exception 'Este jugador temporal ya no se puede editar en esta plantilla.';
  end if;
end;
$$;

revoke all on function public.update_quick_tournament_team(uuid, uuid, text, text, text) from public, anon;
revoke all on function public.update_quick_tournament_player(uuid, uuid, uuid, text, integer, text) from public, anon;
grant execute on function public.update_quick_tournament_team(uuid, uuid, text, text, text) to authenticated;
grant execute on function public.update_quick_tournament_player(uuid, uuid, uuid, text, integer, text) to authenticated;

-- PostgREST debe cargar las dos RPC tras confirmar sus firmas y permisos.
notify pgrst, 'reload schema';

commit;
