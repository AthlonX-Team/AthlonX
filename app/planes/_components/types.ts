'use client'

export type AccountKind = 'persona' | 'equipo' | 'organizacion'
export type PublicPlan = {
  code: string
  name: string
  tagline: string | null
  includes_plan: string | null
  kind: 'individual' | 'grupo'
  account_type: AccountKind
  price_pending: boolean
  monthly_price: number
  annual_enabled: boolean
  annual_price: number | null
  seats: number
  features: string[]
}
