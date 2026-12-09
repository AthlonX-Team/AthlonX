'use client'

import { LeagueFormat, LeaguePairing } from '../../../lib/league'

export type Division = { id: string; name: string }
export type Team = { id: string; name: string; division_id: string }
export type LeagueMatch = {
  id: string
  fixture_id: string
  date_number: number
  division_id: string | null
  local_team_id: string
  visitor_team_id: string
  local_score: number
  visitor_score: number
  status: string
  is_paused?: boolean
  match_phase?: string
  overtime_minutes?: number
  overtime_started_at?: string | null
  // Fútbol: tanda de penales que decide un cruce de fase final empatado.
  shootout_local_score?: number | null
  shootout_visitor_score?: number | null
}
export type LeagueSettings = {
  format: LeagueFormat
  legs: number
  playoffTeams: number
  courts: number
  halfMinutes: number
  halftimeMinutes: number
  intervalMinutes: number
  // Fútbol por llave: cómo se define un empate (texto listo para mostrar).
  tiebreak?: string
}
export type ScheduleDate = {
  calendarDate: string | null
  stage: 'league' | 'quarterfinal' | 'semifinal' | 'final'
  recesses: { time: string; minutes: number }[]
  matches: (LeaguePairing & { time: string; court: number })[]
}
export type Mode = 'automatic' | 'manual'

// El formato se elige al crear la liga; aquí solo se muestra.
