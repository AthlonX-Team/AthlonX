// Tabla de posiciones de rugby.

export type StandingRow = { teamId: string; played: number; wins: number; draws: number; losses: number; pointsFor: number; pointsAgainst: number; points: number }

// Tabla de rugby: victoria 4, empate 2, derrota 0. Desempata diferencia y puntos a favor.
export function leagueStandings(
  teamIds: string[],
  matches: { local_team_id: string; visitor_team_id: string; local_score: number; visitor_score: number; status: string }[],
  adjustments: Record<string, number> = {}
) {
  return teamIds
    .map((teamId) => {
      const row: StandingRow = { teamId, played: 0, wins: 0, draws: 0, losses: 0, pointsFor: 0, pointsAgainst: 0, points: adjustments[teamId] || 0 }
      for (const match of matches) {
        if (match.status !== 'finished' || (match.local_team_id !== teamId && match.visitor_team_id !== teamId)) continue
        const local = match.local_team_id === teamId
        const scored = local ? match.local_score : match.visitor_score
        const conceded = local ? match.visitor_score : match.local_score
        row.played += 1
        row.pointsFor += scored
        row.pointsAgainst += conceded
        if (scored > conceded) {
          row.wins += 1
          row.points += 4
        } else if (scored === conceded) {
          row.draws += 1
          row.points += 2
        } else row.losses += 1
      }
      return row
    })
    .sort((left, right) => right.points - left.points || right.pointsFor - right.pointsAgainst - (left.pointsFor - left.pointsAgainst) || right.pointsFor - left.pointsFor)
}
