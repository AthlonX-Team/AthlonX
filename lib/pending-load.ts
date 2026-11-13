'use client'

import { useEffect, useState } from 'react'
import { supabase } from './supabase'

// Evento que avisa que cambió lo pendiente de Carga y salud (por ejemplo, después de responder una encuesta).
export const PENDING_LOAD_EVENT = 'athlonx-load-pending-changed'

// Cuántas encuestas abiertas le faltan por responder al atleta. La bolita del menú sigue encendida hasta que responda.
export function usePendingLoadCount() {
  const [count, setCount] = useState(0)

  useEffect(() => {
    let active = true
    async function refresh() {
      if (!supabase) return
      const { data: user } = await supabase.auth.getUser()
      if (!user.user) return setCount(0)
      const { data, error } = await supabase.rpc('my_open_load_surveys')
      if (!active) return
      setCount(error ? 0 : (data ?? []).length)
    }
    void refresh()
    window.addEventListener(PENDING_LOAD_EVENT, refresh)
    return () => {
      active = false
      window.removeEventListener(PENDING_LOAD_EVENT, refresh)
    }
  }, [])

  return count
}
