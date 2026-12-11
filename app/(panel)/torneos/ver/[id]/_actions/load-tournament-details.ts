import type { TournamentPayload } from '../_lib/types'
import { supabase } from '../../../../../../lib/supabase'
import { MatchEvent, MatchEventCorrection, TournamentFixtureCallup, TournamentFixtureCallupPlayer } from '../_lib/types'
import type { useTournamentState } from '../_hooks/use-tournament-state'

// Detalles del torneo: rosters, eventos, correcciones y convocatorias.
export async function loadTournamentDetails(
  estado: ReturnType<typeof useTournamentState>,
  payload: TournamentPayload,
  normalizedPayload: TournamentPayload,
  teamDivisionRows: Array<{ id: string; team_id: string; name: string }> | null,
  ownerRow: any,
  userData: any
) {
  const { params, data, setRosters, setFixtureCallups, setFixtureCallupPlayers, setMatchEvents, setMatchEventCorrections } = estado
  const matchIds = (payload.matches ?? []).map((match) => match.id)
  if (matchIds.length) {
    const { data: eventRows } = await supabase
      .from('match_events')
      .select('id, match_id, team_id, player_id, event_type, points, match_second, ' + 'created_at, is_corrected, correction_reason, corrected_at')
      .in('match_id', matchIds)
    setMatchEvents((eventRows ?? []) as unknown as MatchEvent[])
    const { data: correctionRows } = await supabase
      .from('match_event_corrections')
      .select('id, match_event_id, match_id, event_type, points_removed, reason, created_at')
      .in('match_id', matchIds)
      .order('created_at', { ascending: false })
    setMatchEventCorrections((correctionRows ?? []) as MatchEventCorrection[])
  } else {
    setMatchEvents([])
    setMatchEventCorrections([])
  }
  const teamIds = (payload.teams ?? []).map((team) => team.id)
  if (teamIds.length) {
    const { data: links } = await supabase.from('team_players').select('team_id, division_id, player_id, is_substitute').in('team_id', teamIds)
    const playerIds = (links ?? []).map((link) => link.player_id)
    const { data: players } = playerIds.length
      ? await supabase.from('players').select('id, user_id, full_name, shirt_number, position, is_official, claimed_player_id, temporary_tournament_id').in('id', playerIds)
      : { data: [] }
    const claimedIds = (players ?? []).map((player) => player.claimed_player_id).filter(Boolean) as string[]
    const { data: claimedPlayers } = claimedIds.length
      ? await supabase.from('players').select('id, user_id, full_name, shirt_number, position, is_official, claimed_player_id, temporary_tournament_id').in('id', claimedIds)
      : { data: [] }
    const playerMap = new Map([...(players ?? []), ...(claimedPlayers ?? [])].map((player) => [player.id, player]))
    const teamDivisionNameById = new Map((teamDivisionRows ?? []).map((division) => [`${division.team_id}:${division.id}`, division.name]))
    setRosters(
      (links ?? []).flatMap((link) => {
        const player = playerMap.get(link.player_id)
        const displayPlayer = player?.claimed_player_id ? playerMap.get(player.claimed_player_id) || player : player
        return displayPlayer
          ? [
              {
                team_id: link.team_id,
                division_id: link.division_id || null,
                division_name: teamDivisionNameById.get(`${link.team_id}:${link.division_id}`) || null,
                player_id: player.id,
                user_id: displayPlayer.user_id || null,
                full_name: displayPlayer.full_name,
                shirt_number: displayPlayer.shirt_number,
                position: displayPlayer.position || null,
                is_substitute: link.is_substitute,
                is_official: player.is_official,
                claimed_player_id: player.claimed_player_id || null,
                temporary_tournament_id: player.temporary_tournament_id,
              },
            ]
          : []
      })
    )
  } else setRosters([])
  const fixtureIds = Array.from(new Set((payload.matches ?? []).map((match) => match.fixture_id)))
  if (fixtureIds.length) {
    const { data: callupRows } = await supabase
      .from('tournament_fixture_callups')
      .select('id, fixture_id, team_id, division_id, status, deadline_at')
      .eq('tournament_id', params.id)
      .in('fixture_id', fixtureIds)
    const callupIds = (callupRows ?? []).map((callup) => callup.id)
    const { data: callupPlayerRows } = callupIds.length
      ? await supabase.from('tournament_fixture_callup_players').select('callup_id, player_id, state, shirt_number').in('callup_id', callupIds)
      : { data: [] }
    setFixtureCallups((callupRows ?? []) as TournamentFixtureCallup[])
    setFixtureCallupPlayers((callupPlayerRows ?? []) as TournamentFixtureCallupPlayer[])
  } else {
    setFixtureCallups([])
    setFixtureCallupPlayers([])
  }
}
