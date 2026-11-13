export type TeamTournamentLink = {
  tournament_id: string
  division_id: string
  tournament_divisions: { name: string } | Array<{ name: string }> | null
}
export type TeamTournament = { id: string; name: string; status: string; start_date: string | null }
export type TeamDivision = { id: string; name: string }
export type TeamRow = { id: string; name: string; division_id: string; division_name: string }
export type MatchRow = {
  id: string
  fixture_id: string
  date_number: number
  calendar_date: string | null
  scheduled_time: string | null
  division_id: string
  local_team_id: string
  visitor_team_id: string
  local: { name: string } | Array<{ name: string }> | null
  visitor: { name: string } | Array<{ name: string }> | null
}
export type RosterRow = {
  team_id: string
  division_id: string | null
  division_name: string | null
  player_id: string
  full_name: string
  shirt_number: number | null
  position: string | null
}
export type TeamPlayerProfile = { id: string; full_name: string; shirt_number: number | null; position: string | null }
export type TournamentWithCallups = TeamTournament & {
  divisions: TeamDivision[]
  teams: TeamRow[]
  matches: ReturnType<typeof normalizeMatch>[]
  rosters: RosterRow[]
}

export function relatedName(value: MatchRow['local']) {
  return Array.isArray(value) ? value[0]?.name || 'Rival pendiente' : value?.name || 'Rival pendiente'
}


// Quita acentos y mayúsculas para comparar nombres de división.
export function foldName(name: string) {
  return name
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .trim()
    .toLowerCase()
}


export function normalizeMatch(
  match: MatchRow,
  fixtureById: Map<string, { id: string; tournament_id: string; date_number: number; calendar_date: string | null }>,
  divisionNames: Map<string, string>
) {
  const fixture = fixtureById.get(match.fixture_id)
  return {
    id: match.id,
    fixture_id: match.fixture_id,
    tournament_id: fixture?.tournament_id || '',
    date_number: fixture?.date_number || 0,
    calendar_date: fixture?.calendar_date || null,
    scheduled_time: match.scheduled_time,
    division_name: divisionNames.get(match.division_id) || 'División',
    local_team_id: match.local_team_id,
    local_team_name: relatedName(match.local),
    visitor_team_id: match.visitor_team_id,
    visitor_team_name: relatedName(match.visitor),
  }
}
