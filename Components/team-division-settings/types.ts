'use client'

export type MemberRole = 'owner' | 'atleta' | 'entrenador' | 'staff' | 'directivo'
export type EditableDivisionRole = 'atleta' | 'entrenador' | 'staff'
export type TeamDivision = { id: string; name: string }
export type TeamPlayer = {
  player_id: string
  division_id: string | null
  player: { id: string; user_id?: string | null; full_name: string; shirt_number: number | null; position: string | null; photo_url?: string | null }
}
export type DivisionMember = {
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
export type Candidate = { id: string; full_name: string; avatar_url: string | null; username: string | null; athlonx_code: string | null }
