'use client'

import { Row, StandingAdjustment, StandingsMatch, StandingsTeam } from './types'

export const tiebreakNames: Record<string, [string, string]> = {
  points: ['puntos', 'puntos'],
  goal_difference: ['diferencia de puntos', 'diferencia de goles'],
  goals_for: ['puntos a favor', 'goles a favor'],
  wins: ['victorias', 'victorias'],
}

// Ajustes: verde si suman, rojo si restan.
export function adjustmentTone(value: number) {
  return value > 0 ? 'text-[var(--ax-accent-text)]' : value < 0 ? 'text-[var(--ax-danger-text)]' : 'text-[var(--ax-muted)]'
}
export function shortDate(date: string | null) {
  return date ? new Intl.DateTimeFormat('es-PA', { day: 'numeric', month: 'short' }).format(new Date(`${date}T12:00:00`)) : ''
}
export const paper = { navy: '#0b1d2c', night: '#061019', lime: '#b4ff45', line: '#d1dbe6', faint: '#e6ebf0', dim: '#33495c', dimmer: '#1f3342' }
export function calculateDivisionRows({
  teams,
  matches,
  divisionId,
  adjustments,
  tiebreakers,
  points,
}: {
  teams: StandingsTeam[]
  matches: StandingsMatch[]
  divisionId: string
  adjustments: StandingAdjustment[]
  tiebreakers: string[]
  points: { win: number; draw: number; loss: number }
}): Row[] {
  const played = matches
    .filter((match) => match.division_id === divisionId)
    .filter((match) => match.status === 'finished')
    .sort((left, right) => left.date_number - right.date_number || (left.scheduled_time || '').localeCompare(right.scheduled_time || ''))
  return teams
    .filter((team) => team.division_id === divisionId)
    .map((team) => {
      const adjustment = adjustments.find((item) => item.division_id === divisionId && item.team_id === team.id)?.points_adjustment || 0
      const row: Row = { team, played: 0, wins: 0, draws: 0, losses: 0, pointsFor: 0, pointsAgainst: 0, points: 0, adjustment, totalPoints: 0, recent: [] }
      for (const match of played) {
        if (match.local_team_id !== team.id && match.visitor_team_id !== team.id) continue
        const local = match.local_team_id === team.id
        const scored = local ? match.local_score : match.visitor_score
        const conceded = local ? match.visitor_score : match.local_score
        row.played += 1
        row.pointsFor += scored
        row.pointsAgainst += conceded
        if (scored > conceded) {
          row.wins += 1
          row.points += points.win
          row.recent.push('G')
        } else if (scored === conceded) {
          row.draws += 1
          row.points += points.draw
          row.recent.push('E')
        } else {
          row.losses += 1
          row.points += points.loss
          row.recent.push('P')
        }
      }
      row.recent = row.recent.slice(-3)
      row.totalPoints = row.points + row.adjustment
      return row
    })
    .sort((a, b) => {
      for (const criterion of tiebreakers) {
        if (criterion === 'points' && b.totalPoints !== a.totalPoints) return b.totalPoints - a.totalPoints
        if (criterion === 'goal_difference' && b.pointsFor - b.pointsAgainst !== a.pointsFor - a.pointsAgainst) return b.pointsFor - b.pointsAgainst - (a.pointsFor - a.pointsAgainst)
        if (criterion === 'goals_for' && b.pointsFor !== a.pointsFor) return b.pointsFor - a.pointsFor
        if (criterion === 'wins' && b.wins !== a.wins) return b.wins - a.wins
      }
      // Sin diferencias (por ejemplo, antes de la primera fecha) se ordena alfabéticamente.
      return b.totalPoints - a.totalPoints || b.pointsFor - b.pointsAgainst - (a.pointsFor - a.pointsAgainst) || b.pointsFor - a.pointsFor || a.team.name.localeCompare(b.team.name, 'es')
    })
}
