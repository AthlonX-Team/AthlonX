'use client'

export type Promo = {
  id: string
  code: string
  discount_type: 'percent' | 'fixed'
  amount: number
  applies_to_plans: string[]
  max_uses: number | null
  uses_count: number
  starts_at: string
  ends_at: string | null
  is_active: boolean
}

// Planes a los que puede aplicar un código. El servidor valida que existan en el catálogo.
