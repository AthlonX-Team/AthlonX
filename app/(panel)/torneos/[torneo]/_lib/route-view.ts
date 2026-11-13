import type { FixtureMatch, Tournament } from '../_components/types'

// Partidos del torneo y valores de la vista (estadísticas, permisos y torneo visible).
export function buildRouteView({ tournament, currentUserId, divisions }: { tournament: Tournament; currentUserId: string | null; divisions: string[] }) {
  const teamNames = new Set(tournament.teams.map((team) => team.name))
  const matches = tournament.fixture.filter((match) => teamNames.has(match.local) && teamNames.has(match.visitor))
  const visibleTournament = { ...tournament, fixture: matches }
  const canManageTournament = tournament.createdBy === currentUserId
  const stats = [
    ['Equipos', tournament.teams.length],
    ['Divisiones', divisions.length],
  ]
  return { teamNames, matches, visibleTournament, canManageTournament, stats }
}
