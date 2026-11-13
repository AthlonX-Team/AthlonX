import type { ManualPairing, Match, TournamentTeam } from './types'

// Valida los enfrentamientos armados a mano. Devuelve el primer error o null.
export function manualPairingError(manualPairings: ManualPairing[], teams: TournamentTeam[], competitionFormat: string, matches: Match[]): string | null {
  const pairsInDate = new Set<string>()
  const teamsInDate = new Set<string>()
  for (const pairing of manualPairings) {
    const localTeam = teams.find((team) => team.id === pairing.localTeamId)
    const visitorTeam = teams.find((team) => team.id === pairing.visitorTeamId)
    if (!localTeam || !visitorTeam || localTeam.id === visitorTeam.id) {
      return 'Todos los enfrentamientos manuales deben tener dos equipos válidos.'
    }
    if (localTeam.division_id !== pairing.divisionId || visitorTeam.division_id !== pairing.divisionId) {
      return 'Los equipos de un enfrentamiento deben pertenecer a la misma división.'
    }
    if (teamsInDate.has(localTeam.id) || teamsInDate.has(visitorTeam.id)) {
      return 'Un equipo no puede jugar dos veces en la misma fecha.'
    }
    const pairKey = [localTeam.id, visitorTeam.id].sort().join(':')
    if (pairsInDate.has(pairKey)) return 'Ese enfrentamiento está repetido en la fecha.'
    if (
      competitionFormat === 'quick_league' &&
      matches.some((match) => {
        const existingKey = [match.local_team_id, match.visitor_team_id].sort().join(':')
        return match.division_id === pairing.divisionId && existingKey === pairKey
      })
    ) {
      return 'Ese enfrentamiento ya existe en otra fecha del todos contra todos.'
    }
    pairsInDate.add(pairKey)
    teamsInDate.add(localTeam.id)
    teamsInDate.add(visitorTeam.id)
  }
  return null
}
