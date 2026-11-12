'use client'

import { ResultLetter } from '../../../lib/standings-print';

export type StandingsTeam = { id: string; name: string; logo_url: string | null; division_id: string; division_name: string }
export type StandingsMatch = {
  id: string
  date_number: number
  calendar_date: string | null
  division_id: string | null
  scheduled_time: string | null
  court_number?: number | null
  status: string
  local_team_id: string
  local_team_name: string
  visitor_team_id: string
  visitor_team_name: string
  local_score: number
  visitor_score: number
  stage?: string
}
export type StandingsTournament = {
  id: string
  name: string
  season: string | null
  status?: string
  athlonx_code: string | null
  cover_url: string | null
  discipline: { code: string } | null
  modality: { id: string; name: string } | null
  organization: { id: string; name: string } | null
  organizer_team: { name: string } | null
}
export type StandingAdjustment = { division_id: string; team_id: string; points_adjustment: number; reason: string }
export type AdjustmentHistory = { id: string; division_id: string; team_id: string; points_adjustment: number; reason: string; created_at: string; created_by: string }
export type Row = {
  team: StandingsTeam
  played: number
  wins: number
  draws: number
  losses: number
  pointsFor: number
  pointsAgainst: number
  points: number
  adjustment: number
  totalPoints: number
  recent: ResultLetter[]
}
export type PdfDesign = 'oficial' | 'compacto' | 'compartir'
