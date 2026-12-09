'use client'

import { useMemo, useState } from 'react'
import type { LeagueSettings, ScheduleDate } from './torneo/league-generator'

export type Division = { id: string; name: string }
export type Team = { id: string; name: string; division_id: string; division_name: string; logo_url: string | null }
export type FixtureMatch = {
  id: string
  fixture_id: string
  date_number: number
  calendar_date: string | null
  division_id: string | null
  division_name: string | null
  local_team_id: string
  local_team_name: string
  visitor_team_id: string
  visitor_team_name: string
  scheduled_time: string | null
  court_number?: number | null
  status: string
  local_score: number
  visitor_score: number
  match_phase?: string
  overtime_minutes?: number | null
  overtime_started_at?: string | null
}
export type MatchEvent = { match_id: string; team_id?: string | null; event_type: string; points: number; is_corrected?: boolean }
export type Mode = 'automatic' | 'manual'

export type TournamentFixtureGeneratorProps = {
  tournamentId: string
  tournamentName: string
  tournamentStatus: string
  competitionFormat: string
  footballKnockout?: boolean
  discipline?: string
  divisions: Division[]
  teams: Team[]
  matches: FixtureMatch[]
  events?: MatchEvent[]
  stageByFixture: Record<string, string>
  leagueSettings: LeagueSettings
  adjustments: Record<string, number>
  startDate: string | null
  canManage: boolean
  onQueueSchedule: (dates: ScheduleDate[], settings: LeagueSettings, summary: string) => void
  onOpenCalendar?: () => void
}

// Textos de cada modo según el formato de la disciplina.
function modeCopy(knockout: boolean, basketball: boolean) {
  if (basketball)
    return {
      automatic: 'Sorteo aleatorio de los 16 equipos en octavos. Puedes ajustar los cruces antes de publicar.',
      manual: 'Ubicas tú a cada equipo en los 8 cruces de octavos.',
    }
  if (knockout)
    return {
      automatic: 'AthlonX sortea los cruces de la primera ronda y asigna cancha y hora a cada ronda.',
      manual: 'Defines los cruces de la primera ronda con su hora y cancha.',
    }
  return {
    automatic: 'Indicas cuántos partidos se juegan por fecha y AthlonX crea las fechas hasta completar la liga.',
    manual: 'Eliges cada enfrentamiento de una fecha. AthlonX calcula los horarios.',
  }
}

// Estado y datos derivados de TournamentFixtureGenerator: modo de generación y formato de la disciplina.
export function useTournamentFixtureGenerator({ footballKnockout = false, events = [], discipline, competitionFormat, divisions, teams }: TournamentFixtureGeneratorProps) {
  const [mode, setMode] = useState<Mode>('automatic')
  const basketball = discipline === 'baloncesto'
  const knockout = basketball || (footballKnockout && competitionFormat === 'knockout')
  const copy = modeCopy(knockout, basketball)
  const divisionRows = useMemo(() => {
    const known = new Map(divisions.map((division) => [division.id, division]))
    for (const team of teams) if (!known.has(team.division_id)) known.set(team.division_id, { id: team.division_id, name: team.division_name })
    return Array.from(known.values())
  }, [divisions, teams])
  const teamCount = new Set(teams.map((team) => team.id)).size

  return { mode, setMode, basketball, knockout, copy, divisionRows, teamCount, events }
}
