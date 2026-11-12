'use client'

export interface Match {
  id: string
  local_team_id: string | null
  visitor_team_id: string | null
  local_score: number
  visitor_score: number
  status: string
  is_paused?: boolean
  match_phase?: string
  overtime_minutes?: number
  overtime_started_at?: string | null
  elapsed_seconds?: number
}
export interface Team {
  id: string
  name: string
}
export interface OvertimePanelProps {
  match: Match
  localTeam: Team | null
  visitorTeam: Team | null
  onOvertimeStarted?: () => Promise<void>
  onOvertimeFinished?: () => Promise<void>
  pending?: boolean
}
