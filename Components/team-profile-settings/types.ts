'use client'

export type Discipline = {
  id: string
  name: string
  code: string
}
export type TeamForm = {
  name: string
  description: string
  logo_url: string
  country: string
  city: string
  contact_email: string
  contact_phone: string
  website_url: string
  handle: string
  athlonx_code: string
  discipline_id: string
  is_public: boolean
}
