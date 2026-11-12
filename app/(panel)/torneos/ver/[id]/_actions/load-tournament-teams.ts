import { supabase } from '../../../../../../lib/supabase';
import { mergeTeamSummaries } from '../_lib/tournament-utils';
import { TeamSummary } from '../_lib/types';
import type { useTournamentState } from '../_hooks/use-tournament-state';

// Equipos disponibles del torneo, con sus divisiones (oficiales y de la plataforma).
export async function loadAvailableTeams(estado: ReturnType<typeof useTournamentState>, teamRows: any, teamDivisionRows: Array<{ id: string; team_id: string; name: string }> | null) {
  const { setAvailableTeams } = estado
    const teamIds = (teamRows ?? []).map((team) => team.id)
    const { data: legacyDivisionRows } = teamIds.length
      ? await supabase.from('team_players').select('team_id, players(division)').in('team_id', teamIds)
      : { data: [] }
    const divisionNamesByTeam = new Map<string, Set<string>>()
    for (const row of (teamDivisionRows ?? []) as Array<{ team_id: string; name: string }>) {
      if (!divisionNamesByTeam.has(row.team_id)) divisionNamesByTeam.set(row.team_id, new Set())
      divisionNamesByTeam.get(row.team_id)?.add(row.name)
    }
    for (const row of (legacyDivisionRows ?? []) as Array<{ team_id: string; players: { division: string | null } | null }>) {
      const name = row.players?.division?.trim()
      if (!name) continue
      if (!divisionNamesByTeam.has(row.team_id)) divisionNamesByTeam.set(row.team_id, new Set())
      divisionNamesByTeam.get(row.team_id)?.add(name)
    }
    setAvailableTeams(mergeTeamSummaries((teamRows ?? []).map((team) => ({ ...team, divisionNames: Array.from(divisionNamesByTeam.get(team.id) ?? []) })) as TeamSummary[]))
}
