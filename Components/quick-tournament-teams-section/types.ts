'use client'

export type Division = { id: string; name: string; sort_order: number }
export type Modality = { code: string; name: string }
export type ModalityRule = { max_roster_size: number; players_on_field: number }
export type TeamSummary = { id: string; name: string; athlonx_code: string | null; handle: string | null; divisionNames?: string[] }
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
export type PlayerSummary = { id: string; full_name: string; shirt_number: number | null; position: string | null; user_id: string | null }
export type RosterEntry = {
  team_id: string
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
export type PendingInvitation = { team_id: string; team_name: string; division_id: string; division_name: string; sent_at: string; status: string }
export type QuickTeamValues = { name: string; phone: string; logoUrl: string }
export type QuickPlayerValues = { name: string; shirtNumber: string; position: string }
export type Props = {
  // Para guardar el logo de los equipos no registrados en la carpeta del torneo (R2).
  tournamentId: string
  teams: TournamentTeam[]
  rosters: RosterEntry[]
  divisions: Division[]
  availableTeams: TeamSummary[]
  availablePlayers: PlayerSummary[]
  pendingInvitations?: PendingInvitation[]
  modality: Modality | null
  modalityRule?: ModalityRule | null
  maxTeams?: number | null
  maxRoster?: number | null
  officialPlayerId: string
  canManage: boolean
  editMode: boolean
  currentUserId: string
  onAddTeam: (teamId: string, divisionId: string) => void
  onAddQuickTeam: (values: QuickTeamValues & { divisionId: string }) => void
  onRemoveTeam: (team: TournamentTeam) => void
  onAddQuickPlayer: (teamId: string, values: QuickPlayerValues) => void
  onAddExistingPlayer: (teamId: string, playerId: string) => void
  onEditTeam: (teamId: string, values: QuickTeamValues) => Promise<string | null>
  onEditPlayer: (teamId: string, playerId: string, values: QuickPlayerValues) => Promise<string | null>
  onClaimGuestPlayer: (guestPlayerId: string, guestPlayerName: string) => void
  onNumberRequest: (request: { teamId: string; playerId: string; playerName: string; currentNumber: number | null }) => void
}
