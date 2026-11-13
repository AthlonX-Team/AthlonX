import type { LeaguePairing } from '../../../../lib/league'
import type { LeagueMatch } from '../types'

export type StandingsDivision = { id: string; name: string; teamIds: string[]; rows: { teamId: string; points: number }[] }

// Cuartos: 1.º vs 8.º, 2.º vs 7.º, 3.º vs 6.º, 4.º vs 5.º
export function quarterPairingsOf(standings: StandingsDivision[], playoffTeams: number): LeaguePairing[] {
  return standings.flatMap((division) =>
    playoffTeams === 8 && division.rows.length >= 8
      ? [
          { divisionId: division.id, localTeamId: division.rows[0].teamId, visitorTeamId: division.rows[7].teamId },
          { divisionId: division.id, localTeamId: division.rows[1].teamId, visitorTeamId: division.rows[6].teamId },
          { divisionId: division.id, localTeamId: division.rows[2].teamId, visitorTeamId: division.rows[5].teamId },
          { divisionId: division.id, localTeamId: division.rows[3].teamId, visitorTeamId: division.rows[4].teamId },
        ]
      : []
  )
}

// Semifinales: 1.º vs 4.º y 2.º vs 3.º (desde tabla si 4 equipos, desde cuartos si 8)
export function semiPairingsOf(standings: StandingsDivision[], playoffTeams: number, quarters: LeagueMatch[], winnerOf: (match: LeagueMatch) => string): LeaguePairing[] {
  return playoffTeams === 8
    ? standings.flatMap((division) => {
        const divisionQuarters = quarters.filter((match) => match.division_id === division.id)
        if (divisionQuarters.length < 4) return []
        const winners = [
          winnerOf(divisionQuarters[0]), // 1.º vs 8.º
          winnerOf(divisionQuarters[1]), // 2.º vs 7.º
          winnerOf(divisionQuarters[2]), // 3.º vs 6.º
          winnerOf(divisionQuarters[3]), // 4.º vs 5.º
        ]
        return winners.every(Boolean)
          ? [
              { divisionId: division.id, localTeamId: winners[0], visitorTeamId: winners[3] },
              { divisionId: division.id, localTeamId: winners[1], visitorTeamId: winners[2] },
            ]
          : []
      })
    : standings.flatMap((division) =>
        playoffTeams === 4 && division.rows.length >= 4
          ? [
              { divisionId: division.id, localTeamId: division.rows[0].teamId, visitorTeamId: division.rows[3].teamId },
              { divisionId: division.id, localTeamId: division.rows[1].teamId, visitorTeamId: division.rows[2].teamId },
            ]
          : []
      )
}

// Final: ganadores de semifinal o 1.º vs 2.º
export function finalPairingsOf(standings: StandingsDivision[], playoffTeams: number, semis: LeagueMatch[], winnerOf: (match: LeagueMatch) => string): LeaguePairing[] {
  return playoffTeams === 2
    ? standings.filter((division) => division.rows.length >= 2).map((division) => ({ divisionId: division.id, localTeamId: division.rows[0].teamId, visitorTeamId: division.rows[1].teamId }))
    : standings.flatMap((division) => {
        const divisionSemis = semis.filter((match) => match.division_id === division.id)
        const winners = divisionSemis.map(winnerOf)
        return divisionSemis.length === 2 && winners.every(Boolean) ? [{ divisionId: division.id, localTeamId: winners[0], visitorTeamId: winners[1] }] : []
      })
}
