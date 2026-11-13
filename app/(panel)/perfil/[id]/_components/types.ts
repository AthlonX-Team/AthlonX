'use client'

export type Discipline = { id: string; code: string; name: string }
export type PublicProfile = { id: string; full_name: string; avatar_url: string | null; username: string | null; athlonx_code: string | null; country: string | null }
export type Role = { role: string }
export type Label = { role: string; role_label: string | null; organization_id: string | null; organization_name: string | null; team_id: string | null; team_name: string | null }
export type TeamAffiliation = {
  team_id: string
  team_name: string
  team_city: string | null
  organization_id: string | null
  organization_name: string | null
  discipline_id: string | null
  discipline_code: string | null
  discipline_name: string | null
  role: string
  role_label: string | null
}
export type OrganizationAffiliation = { organization_id: string; name: string; athlonx_code: string | null; role: string }
export type Tournament = {
  id: string
  name: string
  athlonx_code: string | null
  season: number | string | null
  status: string | null
  start_date: string | null
  end_date: string | null
  cover_url: string | null
  discipline_name: string | null
  modality: { id: string; code: string; name: string } | null
  created_by_profile: boolean
}
export type PersonaPayload = {
  profile: PublicProfile | null
  public_age: number | null
  contact: { email: string | null; phone: string | null } | null
  roles: Role[]
  labels: Label[]
  teams: TeamAffiliation[]
  organizations: OrganizationAffiliation[]
  tournaments: Tournament[]
  disciplines: Discipline[]
}

// En el perfil público solo se muestran los roles de atleta y entrenador.
