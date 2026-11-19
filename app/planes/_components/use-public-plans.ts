'use client'

import { useEffect, useState } from 'react'
import { supabase } from '../../../lib/supabase'
import { PublicPlan } from './types'

// Planes activos tal como se configuran en Panel admin → Planes. Los usan /planes y la portada.
export function usePublicPlans() {
  const [plans, setPlans] = useState<PublicPlan[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    async function load() {
      if (!supabase) return setLoading(false)
      const { data } = await supabase
        .from('plans')
        .select('code, name, tagline, includes_plan, kind, account_type, price_pending, monthly_price, annual_enabled, annual_price, seats, features')
        .eq('is_active', true)
        .order('sort_order')
      if (!active) return
      setPlans((data ?? []) as PublicPlan[])
      setLoading(false)
    }
    void load()
    return () => {
      active = false
    }
  }, [])

  return { plans, loading }
}
