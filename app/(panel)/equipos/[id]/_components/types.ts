'use client'

export type Discipline = { id: string; code: string; name: string }
export type OrganizationSummary = { id: string; name: string; athlonx_code: string | null; handle: string | null }
export type TeamRecord = {
  id: string
  name: string
  logo_url: string | null
  country: string | null
  city: string | null
  athlonx_code: string | null
  handle: string | null
  description: string | null
  contact_email: string | null
  contact_phone: string | null
  website_url: string | null
  discipline: Discipline | null
  organization: OrganizationSummary | null
}
export type Label = { user_id: string; full_name: string; avatar_url: string | null; username: string | null; role: string; role_label: string | null }
export type Player = {
  id: string
  profile_id?: string | null
  full_name: string
  avatar_url?: string | null
  shirt_number: number | null
  position: string | null
  division_id?: string | null
  division_name?: string | null
}
export type TeamDivision = { id: string; name: string; athlonx_code: string | null; level: string | null; age_group: string | null; gender: string | null; players: Player[] }
export type Tournament = {
  id: string
  name: string
  cover_url: string | null
  season: number | string | null
  status: string | null
  start_date: string | null
  end_date: string | null
  discipline_name: string | null
  modality: { id: string; code: string; name: string } | null
  participation_type: 'created' | 'participated' | 'created_and_participated'
}
export type TeamPayload = { team: TeamRecord | null; labels: Label[]; players: Player[]; tournaments: Tournament[] }
export type TournamentFilter = 'all' | 'created' | 'participated'
