'use client'

import { useEffect, useMemo, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { isoDate, PeriodMode, rangeFor, yearsFor } from '../estadisticas/periodo'
import { teamFlag } from './team-plan/utils'
import type { ActiveTeam } from './team-plan/types'

export type SeasonStats = {
  from: string
  to: string
  summary: { jugados: number; ganados: number; empatados: number; perdidos: number }
  players: Array<{ nombre: string; posicion: string; partidos: number; anotaciones: number; puntos: number; tarjetas: number }>
}

// Estado, consultas y cálculos de las estadísticas del equipo: periodo, temporadas y exportación.
export function useTeamStats(ctx: ActiveTeam) {
  const team = ctx.team!
  const usage = ctx.usage
  const isPro = teamFlag(usage, 'comparar_temporadas')
  const reportsOn = teamFlag(usage, 'reportes')
  const currentYear = new Date().getFullYear()
  const [mode, setMode] = useState<PeriodMode>('anio')
  const [anchor, setAnchor] = useState(() => isoDate(new Date()))
  const [year, setYear] = useState(currentYear)
  const [stats, setStats] = useState<SeasonStats | null>(null)
  const [years, setYears] = useState<Array<{ temporada: number; jugados: number; ganados: number }>>([])
  const [error, setError] = useState('')

  const range = useMemo(() => rangeFor(mode, anchor, year), [mode, anchor, year])
  const periodYear = mode === 'anio' ? year : Number(anchor.slice(0, 4))
  const locked = !isPro && periodYear !== currentYear

  useEffect(() => {
    if (!supabase || locked) return
    let active = true
    supabase.rpc('team_season_stats', { p_team: team.id, p_from: range.from, p_to: range.to }).then(({ data, error: rpcError }) => {
      if (!active) return
      if (rpcError) {
        setError(rpcError.message)
        setStats(null)
      } else {
        setError('')
        setStats(data as SeasonStats)
      }
    })
    return () => {
      active = false
    }
  }, [team.id, range.from, range.to, locked])

  useEffect(() => {
    if (!supabase || !isPro) return
    supabase.rpc('team_compare_seasons', { p_team: team.id }).then(({ data }) => setYears((data ?? []) as typeof years))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [team.id, isPro])

  const header = ['Jugador', 'Posición', 'Partidos', 'Anotaciones', 'Puntos', 'Tarjetas']
  const rows = () => (stats?.players ?? []).map((p) => [p.nombre, p.posicion, p.partidos, p.anotaciones, p.puntos, p.tarjetas])
  const summary = stats?.summary

  return { team, usage, isPro, reportsOn, currentYear, mode, setMode, anchor, setAnchor, year, setYear, stats, years, error, range, periodYear, locked, header, rows, summary }
}
