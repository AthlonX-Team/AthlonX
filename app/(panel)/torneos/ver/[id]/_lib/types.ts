'use client'

export type Discipline = { id: string; code: string; name: string }
export type Modality = { id: string; code: string; name: string; discipline_id?: string }
export type OrganizationSummary = { id: string; name: string; athlonx_code: string | null; handle: string | null }
export type TeamSummary = {
  id: string
  name: string
  athlonx_code: string | null
  handle: string | null
  organization_id?: string | null
  discipline_id?: string | null
  created_by?: string | null
  divisionNames?: string[]
}
export type PlayerSummary = { id: string; full_name: string; shirt_number: number | null; position: string | null; user_id: string | null }
export type Tournament = {
  id: string
  name: string
  slug: string
  season: string | null
  status: string
  is_quick: boolean
  start_date: string | null
  end_date: string | null
  location: string | null
  country: string | null
  cover_url: string | null
  logo_url: string | null
  athlonx_code: string | null
  discipline: Discipline | null
  modality: Modality | null
  organization: OrganizationSummary | null
  organizer_team: TeamSummary | null
  fixtureMatches?: Match[]
}
export type Division = { id: string; name: string; sort_order: number }
export type TournamentTeam = {
  id: string
  name: string
  logo_url: string | null
  city: string | null
  division_id: string
  division_name: string
  athlonx_code: string | null
  handle: string | null
  is_official: boolean
  contact_phone: string | null
  temporary_tournament_id?: string | null
}
export type ManualPairing = { divisionId: string; localTeamId: string; visitorTeamId: string }
export type AutomaticDivisionConfig = { divisionId: string; matchesPerDate: number; matchesPerTeam?: number; restTeamsPerDate?: number }
export type Match = {
  id: string
  fixture_id: string
  date_number: number
  calendar_date: string | null
  division_id: string | null
  division_name: string | null
  scheduled_time: string | null
  court_number?: number | null
  status: string
  local_team_id: string
  local_team_name: string
  local_logo_url: string | null
  visitor_team_id: string
  visitor_team_name: string
  visitor_logo_url: string | null
  local_score: number
  visitor_score: number
  shootout_local_score?: number | null
  shootout_visitor_score?: number | null
  elapsed_seconds?: number | null
  first_half_seconds?: number | null
  second_half_seconds?: number | null
  // Tiempo extra acumulado (fútbol por llave: los dos tiempos extra).
  extra_time_seconds?: number | null
  started_at?: string | null
  is_paused?: boolean
  period?: 'first_half' | 'second_half' | 'extra_first_half' | 'extra_second_half'
  match_phase?: string
  basketball_version?: number
  overtime_minutes?: number | null
  overtime_started_at?: string | null
}
export type FixtureRecess = { id: string; time: string | null; label?: string | null }
export type FixtureRecord = { id: string; date_number: number; calendar_date: string | null; recesses: FixtureRecess[] | null }
export type TournamentFixtureDate = { fixtureId: string; dateNumber: number; calendarDate: string | null }
export type TournamentFixtureCallup = { id: string; fixture_id: string; team_id: string; division_id: string; status: string; deadline_at: string | null }
export type TournamentFixtureCallupPlayer = { callup_id: string; player_id: string; state: string; shirt_number: number | null }
export type MatchEvent = {
  id: string
  match_id: string
  team_id?: string | null
  player_id?: string | null
  event_type: string
  points: number
  match_second?: number | null
  created_at?: string | null
  is_corrected?: boolean
  correction_reason?: string | null
  corrected_at?: string | null
}
export type ShootoutKick = {
  id: string
  round_number: number
  team_id: string
  result: 'goal' | 'miss'
}
export type MatchRules = {
  half_duration_minutes: number
  halftime_duration_minutes: number
  extra_time_allowed: boolean
  extra_time_half_minutes: number
  penalty_shootout_allowed: boolean
  draws_allowed: boolean
}
export type MatchEventCorrection = {
  id: string
  match_event_id: string
  match_id: string
  event_type: string
  points_removed: number
  reason: string
  created_at: string
}
export type StandingAdjustment = { tournament_id: string; division_id: string; team_id: string; points_adjustment: number; reason: string }
export type RosterEntry = {
  team_id: string
  division_id: string | null
  division_name?: string | null
  player_id: string
  user_id: string | null
  full_name: string
  shirt_number: number | null
  position: string | null
  is_substitute: boolean
  is_official: boolean
  claimed_player_id: string | null
  temporary_tournament_id?: string | null
}
export type TournamentInvitation = {
  id: string
  team_id: string
  division_id: string | null
  status: 'pending' | 'accepted' | 'declined' | 'cancelled'
  created_at: string
  responded_at: string | null
}
export type EditHistory = { id: string; edited_by: string; changes: Record<string, any>; created_at: string }
export type TournamentPayload = { tournament: Tournament | null; divisions: Division[]; teams: TournamentTeam[]; matches: Match[] }
export type ModalityRule = { modality_id: string; players_on_field: number; max_roster_size: number; substitutions_allowed: number; substitutions_unlimited: boolean }
export type EditValues = { name: string; season: string; status: string; start_date: string; end_date: string; country: string; location: string; discipline_id: string; modality_id: string }
export type PendingChange = { label: string; before: string; after: string; beforeValue: string | null; afterValue: string | null }
export type PointRules = { win: number; draw: number; loss: number }
export type FixtureDateChange = { fixtureId: string; calendarDate: string | null }
export type FixtureTimeChange = { matchId: string; scheduledTime: string | null }
export type FixtureMatchChange = { matchId: string; localTeamId: string; visitorTeamId: string }
export type FixtureNewMatch = { fixtureId: string; divisionId: string; localTeamId: string; visitorTeamId: string; scheduledTime: string | null }
export type DraftNewFixtureMatch = { divisionId: string; localTeamId: string; visitorTeamId: string; scheduledTime: string }
export type PendingOperation = {
  id: string
  title: string
  changes: PendingChange[]
  kind: 'invite-team' | 'add-team' | 'remove-team' | 'add-quick-team' | 'add-quick-player' | 'add-existing-player' | 'claim-guest-player' | 'generate-fixture' | 'update-fixture'
  payload: Record<string, string>
}
