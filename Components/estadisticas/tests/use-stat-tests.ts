'use client'

import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../../../lib/supabase'
import type { StatAttribute, StatTest } from '../../../lib/stat-scoring'

export type StatTestInput = {
  nombre: string
  atributo: StatAttribute
  unidad: string
  mejor_si: 'mayor' | 'menor'
  deporte: string
  protocolo: string | null
  fuente: string | null
}

// Catálogo de tests del equipo: generales de la plataforma y propios. Escribe solo tests propios.
export function useStatTests(teamId: string) {
  const [tests, setTests] = useState<StatTest[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    if (!supabase) return setError('Supabase no está configurado.')
    setLoading(true)
    const { data, error: loadError } = await supabase.from('stat_tests').select('*').or(`team_id.is.null,team_id.eq.${teamId}`).order('nombre')
    setLoading(false)
    if (loadError) return setError(loadError.message)
    setError('')
    setTests((data ?? []) as StatTest[])
  }, [teamId])

  useEffect(() => {
    void load()
  }, [load])

  async function save(input: StatTestInput, id: string | null): Promise<string> {
    if (!supabase) return 'Supabase no está configurado.'
    const { data: userData } = await supabase.auth.getUser()
    const row = { ...input, protocolo: input.protocolo || null, fuente: input.fuente || null }
    const request = id
      ? supabase.from('stat_tests').update({ ...row, updated_at: new Date().toISOString() }).eq('id', id)
      : supabase.from('stat_tests').insert({ ...row, team_id: teamId, created_by: userData.user?.id ?? null })
    const { error: saveError } = await request
    if (saveError) return saveError.message
    await load()
    return ''
  }

  async function remove(id: string): Promise<string> {
    if (!supabase) return 'Supabase no está configurado.'
    const { error: deleteError } = await supabase.from('stat_tests').delete().eq('id', id)
    if (deleteError) return deleteError.message
    await load()
    return ''
  }

  return { tests, loading, error, save, remove }
}
