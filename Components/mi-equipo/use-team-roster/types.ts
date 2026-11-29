'use client'

export type MemberRole = 'owner' | 'atleta' | 'entrenador' | 'staff' | 'directivo'
export type TeamDivision = { id: string; name: string }
export type TeamMember = {
  user_id: string
  full_name: string
  avatar_url: string | null
  username: string | null
  athlonx_code: string | null
  role: MemberRole
  role_label: string | null
  division_id: string | null
  division_name: string | null
}
// Fila que devuelve get_team_pending_invitations.
export type PendingInvitationRow = {
  id: string
  target_user_id: string
  full_name: string | null
  username: string | null
  avatar_url: string | null
  role: MemberRole
  role_label: string | null
  division_id: string | null
}

export type PendingInvitation = {
  id: string
  userId: string
  fullName: string
  username: string | null
  avatarUrl: string | null
  role: MemberRole
  roleLabel: string | null
  divisionId: string | null
}

// Un jugador de la plantilla. Puede venir de team_players (con dorsal y posición),
// de una membresía de atleta sin fila en team_players, o de una invitación pendiente.
export type RosterPlayer = {
  key: string
  source: 'roster' | 'member' | 'invitation'
  playerId: string | null
  userId: string | null
  profileId: string | null
  divisionId: string | null
  fullName: string
  username: string | null
  avatarUrl: string | null
  shirtNumber: number | null
  position: string | null
  pending: boolean
  member: TeamMember | null
  invitationId: string | null
}
export type PlayerRow = {
  player_id: string
  division_id: string | null
  players:
    | { id: string; user_id: string | null; full_name: string; shirt_number: number | null; position: string | null; photo_url: string | null }
    | Array<{ id: string; user_id: string | null; full_name: string; shirt_number: number | null; position: string | null; photo_url: string | null }>
    | null
}
export type ProfileRow = { id: string; full_name: string; username: string | null; avatar_url: string | null }
