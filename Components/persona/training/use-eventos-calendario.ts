'use client'

import { useEffect, useState } from 'react'
import { supabase } from '../../../lib/supabase'
import type { OpcionEvento } from './types'

// Eventos del calendario a los que se puede enlazar una sesión. La búsqueda la hace el
// servidor, así que no hay tope útil y se encuentran también los eventos lejanos.
export function useEventosCalendario(teamId: string, buscaEvento: string) {
  const [eventos, setEventos] = useState<OpcionEvento[]>([])
  const [totalEventos, setTotalEventos] = useState(0)
  const [hayMasEventos, setHayMasEventos] = useState(false)

  useEffect(() => {
    if (!supabase || !teamId) {
      setEventos([])
      setTotalEventos(0)
      setHayMasEventos(false)
      return
    }
    // Esperar un poco al teclear evita una consulta por cada letra.
    const espera = window.setTimeout(
      () => {
        void (async () => {
          const { data } = await supabase.rpc('team_calendar_options', {
            p_team: teamId,
            p_busca: buscaEvento.trim() || null,
          })
          const r = (data ?? {}) as { opciones?: OpcionEvento[]; total?: number; hay_mas?: boolean }
          setEventos(r.opciones ?? [])
          setTotalEventos(r.total ?? 0)
          setHayMasEventos(Boolean(r.hay_mas))
        })()
      },
      buscaEvento ? 250 : 0
    )
    return () => window.clearTimeout(espera)
  }, [teamId, buscaEvento])

  return { eventos, totalEventos, hayMasEventos }
}
