import type { SupabaseClient } from '@supabase/supabase-js'
import { isLeagueFormat } from '../../../../../lib/league'

// Configuración de competencia de rugby (7 o XV). Devuelve el mensaje de error, o null si se guardó.
export async function insertRugbySettings(
  db: SupabaseClient,
  tournamentId: string,
  values: {
    sevens: boolean
    competitionFormat: Parameters<typeof isLeagueFormat>[0]
    legs: string
    playoffTeams: string
    courtsCount: string
  }
): Promise<string | null> {
  const { error } = await db.from('tournament_competition_settings').insert({
    tournament_id: tournamentId,
    competition_format: isLeagueFormat(values.competitionFormat) ? values.competitionFormat : 'round_robin',
    round_robin_legs: Number(values.legs),
    qualifying_teams_per_group: Number(values.playoffTeams),
    courts_count: Number(values.courtsCount),
    half_duration_minutes: values.sevens ? 7 : 40,
    halftime_duration_minutes: values.sevens ? 2 : 10,
    interval_between_matches_minutes: 10,
  })
  return error ? error.message : null
}

// Configuración de competencia de fútbol. Devuelve el mensaje de error, o null si se guardó.
export async function insertFootballSettings(
  db: SupabaseClient,
  tournamentId: string,
  values: {
    competitionFormat: string
    courtsCount: number
    ruleId: string | null
    maxTeams: number
    maxRosterSize: number
    halfDuration: number
    halftimeDuration: number
    intervalDuration: number
    legs: number
    playoffTeams: number
    tiebreakMode: string
    extraHalfDuration: number
    extraHalftimeDuration: number
  }
): Promise<string | null> {
  const { error } = await db.from('tournament_competition_settings').insert({
    tournament_id: tournamentId,
    competition_format: values.competitionFormat,
    courts_count: values.courtsCount,
    modality_rules_id: values.ruleId,
    max_teams: values.maxTeams,
    max_roster_size: values.maxRosterSize,
    half_duration_minutes: values.halfDuration,
    halftime_duration_minutes: values.halftimeDuration,
    interval_between_matches_minutes: values.intervalDuration,
    // Liga: vueltas y equipos que pasan a la fase final (sin efecto en la llave directa).
    round_robin_legs: values.legs,
    qualifying_teams_per_group: values.playoffTeams,
    tiebreak_mode: values.tiebreakMode,
    // Con penales directos se guardan los valores por defecto: no se usan.
    extra_half_minutes: values.tiebreakMode === 'extra_time' ? values.extraHalfDuration : 5,
    extra_halftime_minutes: values.tiebreakMode === 'extra_time' ? values.extraHalftimeDuration : 0,
  })
  return error ? error.message : null
}
