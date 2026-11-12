'use client'

export type Team = { id: string; name: string; division_id: string; division_name: string }
export type Match = {
  id: string
  date_number: number
  division_id: string | null
  status: string
  local_team_id: string
  visitor_team_id: string
  local_score: number
  visitor_score: number
  shootout_local_score?: number | null
  shootout_visitor_score?: number | null
  scheduled_time?: string | null
  court_number?: number | null
}
export type MatchEvent = {
  match_id: string
  team_id?: string | null
  event_type: string
  points: number
  is_corrected?: boolean
}
export type Stage = {
  id: string
  division_id: string
  name: string
  round_number: number
  bracket_size: number
}
export type BracketMatch = {
  id: string
  stage_id: string
  position: number
  local_team_id: string | null
  visitor_team_id: string | null
  winner_team_id: string | null
  local_source: string | null
  visitor_source: string | null
  source_match_id: string | null
  status: string
}
export type ManualPairing = {
  localTeamId: string
  visitorTeamId: string
  scheduledTime: string
  courtNumber: string
}
