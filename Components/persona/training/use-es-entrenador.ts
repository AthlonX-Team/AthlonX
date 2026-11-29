'use client'

import { useEffect, useState } from 'react'
import { loadAccountContexts } from '../../../lib/account-contexts/utils'
import { supabase } from '../../../lib/supabase'

// Indica si la persona es entrenador de algún equipo. Vale null mientras se carga.
export function useEsEntrenador() {
  const [esEntrenador, setEsEntrenador] = useState<boolean | null>(null)

  useEffect(() => {
    let activo = true
    async function cargar() {
      if (!supabase) return
      const { data } = await supabase.auth.getUser()
      if (!data.user) return
      const contextos = await loadAccountContexts(data.user.id)
      if (activo) setEsEntrenador(contextos.some((c) => c.contextType === 'team' && c.role === 'entrenador'))
    }
    void cargar()
    return () => {
      activo = false
    }
  }, [])

  return esEntrenador
}
