'use client'

export type TournamentTeam = { id: string; name: string; division_id: string; division_name: string }
export type Division = { id: string; name: string }
export type TournamentMatch = {
  id: string
  fixture_id: string
  date_number: number
  calendar_date: string | null
  scheduled_time: string | null
  division_name: string | null
  local_team_id: string
  local_team_name: string
  visitor_team_id: string
  visitor_team_name: string
}
export type FixtureDate = { fixtureId: string; dateNumber: number; calendarDate: string | null; callupDeadlineAt: string | null; matches: TournamentMatch[] }
export type RosterEntry = { team_id: string; division_id: string | null; division_name?: string | null; player_id: string; full_name: string; shirt_number: number | null; position: string | null }
export type CallupRule = { tournament_id: string; max_players: number; active_players: number; inactive_players: number; lock_hours_before: number }
export type Callup = {
  id: string
  tournament_id: string
  fixture_id: string
  team_id: string
  division_id: string
  status: string
  deadline_at: string
  submitted_at: string | null
  non_participant_player_id: string | null
  reopen_reason: string | null
}
export type CallupPlayer = { callup_id: string; player_id: string; state: 'convocado' | 'no_participante' | 'no_convocado'; shirt_number: number | null }
export type TeamStaff = { user_id: string; full_name: string; role: 'entrenador' | 'staff'; role_label: string | null }
export type PendingSelection = { kind: 'date' | 'division'; value: string }
export type CallupEditorProps = {
  selectedTeam: TournamentTeam | null
  selectedFixture: FixtureDate | null
  eligiblePlayers: RosterEntry[]
  selectedPlayerIds: string[]
  setSelectedPlayerIds: (value: string[]) => void
  inactivePlayerId: string
  setInactivePlayerId: (value: string) => void
  selectedCallup?: Callup
  deadline: string | null
  rule: CallupRule
  canEditSelection: boolean
  canMarkInactive: boolean
  isOwner: boolean
  saving: boolean
  onSaveDraft: () => void
  onSubmit: () => void
  onMarkInactive: () => void
  onReopen: () => void
}
export type CallupEditorV2Props = CallupEditorProps & {
  allowSubmit: boolean
  onBeginEdit: () => void
  onPrint: () => void
  playerShirtNumbers: Record<string, string>
  setPlayerShirtNumbers: (value: Record<string, string>) => void
}
