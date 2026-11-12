'use client'

export type AccountType = 'persona' | 'equipo' | 'organizacion'
export type Plan = {
  code: string
  name: string
  kind: 'individual' | 'grupo'
  monthly_price: number
  annual_enabled: boolean
  annual_price: number | null
  seats: number
  personal_activity_monthly_limit: number | null
  features: string[]
  is_active: boolean
  account_type: AccountType
  price_pending: boolean
  sort_order: number
  tagline: string | null
  includes_plan: string | null
  limits: Record<string, number | null>
  feature_flags: Record<string, boolean>
}
export type Group = 'persona' | 'equipo' | 'organizacion' | 'grupo'
export type Draft = {
  code: string
  accountType: AccountType
  name: string
  tagline: string
  includes: string
  kind: 'individual' | 'grupo'
  monthly: string
  pricePending: boolean
  annualEnabled: boolean
  annual: string
  seats: string
  limit: string
  features: string
  active: boolean
  sort: string
  limits: Record<string, string>
  flags: Record<string, boolean>
}
