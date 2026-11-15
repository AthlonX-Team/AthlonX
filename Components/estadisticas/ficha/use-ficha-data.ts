'use client'

import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../../../lib/supabase'
import type { StatResult, StatSex, StatTest } from '../../../lib/stat-scoring'

export type FichaPlayer = {
  id: string
  userId: string | null
  name: string
  shirtNumber: number | null
  position: string | null
  birthDate: string | null
  gender: StatSex | null
  photoUrl: string | null
}

export type FichaMeasurement = {
  id: string
  player_id: string
  medido_en: string
  estatura_cm: number | null
  peso_kg: number | null
  envergadura_cm: number | null
}

// Datos de la ficha de un equipo: jugadores, tests disponibles, mediciones y resultados.
export function useFichaData(teamId: string) {
  const [players, setPlayers] = useState<FichaPlayer[]>([])
  const [tests, setTests] = useState<StatTest[]>([])
  const [measurements, setMeasurements] = useState<FichaMeasurement[]>([])
  const [results, setResults] = useState<StatResult[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [currentUserId, setCurrentUserId] = useState<string | null>(null)

  const load = useCallback(async () => {
    if (!supabase) return setError('Supabase no está configurado.')
    setLoading(true)
    const [roster, catalog, measured, resultRows, session] = await Promise.all([
      supabase.from('team_players').select('players(id, user_id, full_name, shirt_number, position, birth_date, gender, photo_url)').eq('team_id', teamId),
      supabase.from('stat_tests').select('*').or(`team_id.is.null,team_id.eq.${teamId}`).order('nombre'),
      supabase.from('player_measurements').select('*').eq('team_id', teamId).order('medido_en', { ascending: false }),
      supabase.from('stat_test_results').select('*').eq('team_id', teamId).order('fecha', { ascending: false }),
      supabase.auth.getUser(),
    ])
    setCurrentUserId(session.data.user?.id ?? null)
    const firstError = roster.error || catalog.error || measured.error || resultRows.error
    if (firstError) {
      setError(firstError.message)
      setLoading(false)
      return
    }
    setPlayers(toPlayers(roster.data ?? []))
    setTests((catalog.data ?? []) as StatTest[])
    setMeasurements((measured.data ?? []) as FichaMeasurement[])
    setResults((resultRows.data ?? []) as StatResult[])
    setError('')
    setLoading(false)
  }, [teamId])

  useEffect(() => {
    void load()
  }, [load])

  return { players, tests, measurements, results, loading, error, currentUserId, reload: load }
}

// Convierte la respuesta de team_players en jugadores planos. Jugadores sin datos se conservan.
function toPlayers(rows: Array<{ players: unknown }>): FichaPlayer[] {
  return rows.flatMap((row) => {
    const raw = Array.isArray(row.players) ? row.players[0] : row.players
    if (!raw) return []
    const p = raw as Record<string, unknown>
    return [
      {
        id: String(p.id),
        userId: (p.user_id as string | null) ?? null,
        name: String(p.full_name ?? 'Jugador'),
        shirtNumber: (p.shirt_number as number | null) ?? null,
        position: (p.position as string | null) ?? null,
        birthDate: (p.birth_date as string | null) ?? null,
        gender: (p.gender as StatSex | null) ?? null,
        photoUrl: (p.photo_url as string | null) ?? null,
      },
    ]
  })
}
