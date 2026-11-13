'use client'

export type TournamentTeam = {
  id: string
  name: string
  logo_url: string | null
  division_id: string
  division_name: string
  athlonx_code: string | null
  handle: string | null
  is_official: boolean
  contact_phone: string | null
  city: string | null
}
export type AvailableTeam = { id: string; name: string; athlonx_code: string | null; handle: string | null; divisionNames?: string[] }
export type Division = { id: string; name: string }
export type TournamentFixtureDate = { fixtureId: string; dateNumber: number; calendarDate: string | null }
export type TournamentFixtureCallup = { id: string; fixture_id: string; team_id: string; division_id: string; status: string; deadline_at: string | null }
export type TournamentFixtureCallupPlayer = { callup_id: string; player_id: string; state: string; shirt_number: number | null }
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
}
