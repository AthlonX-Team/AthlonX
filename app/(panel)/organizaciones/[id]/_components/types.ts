'use client'

import type { IconType } from 'react-icons'

export type Discipline = { id: string; code: string; name: string }
export type Modality = { id: string; code: string; name: string; discipline_id: string }
export type Contact = { contact_email: string | null; contact_phone: string | null; website_url: string | null; social_links: Record<string, string> | null }
export type Organization = {
  id: string
  name: string
  type: string
  country: string | null
  city: string | null
  logo_url: string | null
  description: string | null
  slug: string | null
  athlonx_code: string | null
  handle: string | null
} & Contact
export type Team = {
  id: string
  name: string
  logo_url: string | null
  country: string | null
  city: string | null
  discipline_id: string | null
  discipline_code: string | null
  discipline_name: string | null
  athlonx_code: string | null
  handle: string | null
}
export type Relationship = {
  id: string
  direction: 'superior' | 'subordinate'
  relationship_type: string
  organization_id: string
  organization_name: string
  discipline_name: string | null
  authority_depth: number | null
}
export type Tournament = {
  id: string
  name: string
  slug: string | null
  cover_url: string | null
  season: number | string | null
  status: string | null
  start_date: string | null
  end_date: string | null
  discipline_id: string | null
  discipline_name: string | null
  modality: { id: string; code: string; name: string } | null
  participation_type: 'created' | 'participated' | 'created_and_participated'
}
export type OrganizationPayload = {
  organization: Organization | null
  disciplines: Discipline[]
  modalities: Modality[]
  teams: Team[]
  relationships: Relationship[]
  tournaments: Tournament[]
  athlete_count: number | null
}
export type TournamentFilter = 'all' | 'created' | 'participated'
export type SocialIcon = IconType
