import { AutomaticDivisionConfig, TournamentTeam } from './types'

type DivisionRow = { id: string; name: string }

// Valida la configuración antes de generar. Devuelve el primer problema, o null si la generación puede seguir.
export function validateGeneration({
  mode,
  automaticConfigs,
  divisionRows,
  teams,
  selectedTeamIds,
}: {
  mode: 'automatic' | 'manual'
  automaticConfigs: AutomaticDivisionConfig[]
  divisionRows: DivisionRow[]
  teams: TournamentTeam[]
  selectedTeamIds: string[]
}): string | null {
  if (mode !== 'automatic') return null
  for (const config of automaticConfigs) {
    const selectedDivisionTeams = teams.filter((team) => team.division_id === config.divisionId && selectedTeamIds.includes(team.id))
    const maximumMatches = Math.floor(selectedDivisionTeams.length / 2)
    if (!Number.isInteger(config.matchesPerDate) || config.matchesPerDate < 0 || config.matchesPerDate > maximumMatches) {
      return `${divisionRows.find((division) => division.id === config.divisionId)?.name || 'La división'} permite entre 0 y ${maximumMatches} partidos con los equipos seleccionados.`
    }
  }
  if (!automaticConfigs.some((config) => config.matchesPerDate > 0)) return 'Configura al menos un partido para generar la fecha.'
  return null
}

// Equipos únicos con las divisiones en que aparecen.
export function groupTeams(teams: TournamentTeam[]) {
  return teams.reduce<Array<TournamentTeam & { divisions: string[] }>>((groups, team) => {
    const existing = groups.find((item) => item.id === team.id)
    if (existing) {
      if (!existing.divisions.includes(team.division_name)) existing.divisions.push(team.division_name)
    } else groups.push({ ...team, divisions: [team.division_name] })
    return groups
  }, [])
}
