'use client'

export type MemberRole = 'owner' | 'atleta' | 'entrenador' | 'staff' | 'directivo'
export type Candidate = {
  id: string
  full_name: string
  avatar_url: string | null
  username: string | null
  athlonx_code: string | null
}
export type RosterMember = {
  user_id: string
  full_name: string
  avatar_url: string | null
  username: string | null
  athlonx_code: string | null
  role: MemberRole
  role_label: string | null
}
export type RosterPerson = {
  user_id: string
  full_name: string
  avatar_url: string | null
  username: string | null
  athlonx_code: string | null
  roles: RosterMember[]
}
