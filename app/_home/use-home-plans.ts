'use client'

import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { plans as fallback } from './home-data'

export type HomePlan = (typeof fallback)[number]

type PlanRow = { code: string; name: string; tagline: string | null; monthly_price: number | string; features: string[] | null }

// Planes de la portada con los datos que se editan en Panel admin → Planes. Mientras carga, o si falla, usa home-data.
export function useHomePlans(): HomePlan[] {
  const [items, setItems] = useState<HomePlan[]>(fallback)

  useEffect(() => {
    if (!supabase) return
    let active = true
    supabase
      .from('plans')
      .select('code, name, tagline, monthly_price, features')
      .in('code', fallback.map((plan) => plan.code))
      .then(({ data, error }) => {
        if (!active || error || !data) return
        const rows = new Map((data as PlanRow[]).map((row) => [row.code, row]))
        setItems(
          fallback.map((plan) => {
            const row = rows.get(plan.code)
            if (!row) return plan
            return {
              ...plan,
              name: plan.code === 'team_pro' ? plan.name : row.name,
              tagline: row.tagline || plan.tagline,
              price: Number(row.monthly_price).toFixed(2),
              features: row.features?.length ? row.features : plan.features,
            }
          }),
        )
      })
    return () => {
      active = false
    }
  }, [])

  return items
}
