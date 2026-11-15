'use client'

import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'

// Cargos del cuerpo técnico (catálogo staff_positions). Se eligen de una lista y la base guarda su código.
export function useStaffPositions() {
  const [positions, setPositions] = useState<string[]>([])

  useEffect(() => {
    if (!supabase) return
    let active = true
    void supabase
      .from('staff_positions')
      .select('name')
      .eq('is_active', true)
      .order('sort_order')
      .then(({ data }) => {
        if (active) setPositions((data ?? []).map((row) => row.name as string))
      })
    return () => {
      active = false
    }
  }, [])

  return positions
}
