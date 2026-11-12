'use client'

export type OrganizationNode = {
  organization_id: string
  organization_name: string
  organization_type: string
  organization_logo_url: string | null
  parent_organization_id: string | null
  parent_organization_name: string | null
  relationship_type: string | null
  depth: number
}
export type OrganizationOption = {
  id: string
  name: string
  username: string | null
  athlonx_code: string | null
  logo_url: string | null
}
