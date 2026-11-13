import { AdjustmentHistory, StandingsMatch } from '../../../types';
import { shortDate, tiebreakNames } from '../../../utils';
import type { useStandingssectionState } from '../../_hooks/use-standings-section-state';
import type { createStandingssectionPart1 } from './part-1';

export function createStandingssectionPart2(ctx: ReturnType<typeof useStandingssectionState> & ReturnType<typeof createStandingssectionPart1>) {
  const {
    playoffMatches,
    selectedDivisionId,
    adjustments,
    adjustmentHistory,
    tiebreakers,
    pointValues,
    reason,
    isFootball,
    divisions,
    zone,
    divisionMatches,
    calculateStandings,
    lastScheduledDate,
  } = ctx

  // Datos de una división para la tabla y para los documentos.
    function divisionSummary(divisionId: string, divisionName: string) {
      const rows = calculateStandings(divisionId)
      const own = divisionMatches(divisionId)
      const finished = own.filter((match) => match.status === 'finished')
      const lastDate = Math.max(0, ...finished.map((match) => match.date_number))
      const started = finished.length > 0
      const cutLabel = !own.length ? 'Sin fixture' : started ? `Fecha ${lastDate} de ${lastScheduledDate}` : 'Antes de la fecha 1'
      const divisionZone = zone > 0 && zone < rows.length ? zone : 0
      const projection: [string, string][] = started && divisionZone === 4 && rows.length >= 4
        ? [[rows[0].team.name, rows[3].team.name], [rows[1].team.name, rows[2].team.name]]
        : started && divisionZone === 2 && rows.length >= 2 ? [[rows[0].team.name, rows[1].team.name]] : []
      const leagueDone = own.length > 0 && own.every((match) => match.status === 'finished')
      const playoffZone = zone > 0 && rows.length >= zone ? zone : 0
      const placeLabels = ['Primer', 'Segundo', 'Tercer', 'Cuarto', 'Quinto', 'Sexto', 'Séptimo', 'Octavo']
      const slotName = (index: number, teamName: string) => leagueDone ? teamName : `${placeLabels[index]} lugar`
      const seeds = rows.slice(0, playoffZone).map((row, index) => ({ name: slotName(index, row.team.name), points: leagueDone ? row.totalPoints : null }))
      const scoreOf = (match: StandingsMatch, teamId: string) => match.local_team_id === teamId ? match.local_score : match.visitor_score
      const winnerName = (match: StandingsMatch) => {
        if (match.status !== 'finished' || match.local_score === match.visitor_score) return null
        return match.local_score > match.visitor_score ? match.local_team_name : match.visitor_team_name
      }
      const playoffOf = (stage: string) => playoffMatches.filter((match) => match.division_id === divisionId && match.stage === stage)
      const findPlayoff = (stage: string, idA: string, idB: string) => playoffOf(stage).find((match) =>
        (match.local_team_id === idA && match.visitor_team_id === idB) || (match.local_team_id === idB && match.visitor_team_id === idA))
  
      // Cuartos (8 equipos): 1.º vs 8.º, 2.º vs 7.º, 3.º vs 6.º, 4.º vs 5.º
      const quarters = playoffZone === 8 && rows.length >= 8
        ? ([[0, 7], [1, 6], [2, 5], [3, 4]] as const).map(([a, b]) => {
          const left = rows[a]
          const right = rows[b]
          const match = findPlayoff('quarterfinal', left.team.id, right.team.id)
          return {
            left: { name: slotName(a, left.team.name), score: match ? scoreOf(match, left.team.id) : null },
            right: { name: slotName(b, right.team.name), score: match ? scoreOf(match, right.team.id) : null },
            finished: Boolean(match && match.status === 'finished'),
            winner: match ? winnerName(match) : null,
          }
        })
        : []
  
      // Semifinales: si hay cuartos, desde ganadores de cuartos; si no, desde tabla
      const semis = playoffZone === 8 && quarters.length === 4
        ? ([[0, 3], [1, 2]] as const).map(([a, b]) => {
          const quarterWinners = quarters.map((q) => q.winner).filter(Boolean)
          if (quarterWinners.length < 4) return { left: { name: 'Por definir', score: null }, right: { name: 'Por definir', score: null }, finished: false, winner: null }
          const left = quarterWinners[a]
          const right = quarterWinners[b]
          const match = findPlayoff('semifinal', left, right)
          return {
            left: { name: left, score: match ? scoreOf(match, left) : null },
            right: { name: right, score: match ? scoreOf(match, right) : null },
            finished: Boolean(match && match.status === 'finished'),
            winner: match ? winnerName(match) : null,
          }
        })
        : playoffZone === 4 && rows.length >= 4
        ? ([[0, 3], [1, 2]] as const).map(([a, b]) => {
          const left = rows[a]
          const right = rows[b]
          const match = findPlayoff('semifinal', left.team.id, right.team.id)
          return {
            left: { name: slotName(a, left.team.name), score: match ? scoreOf(match, left.team.id) : null },
            right: { name: slotName(b, right.team.name), score: match ? scoreOf(match, right.team.id) : null },
            finished: Boolean(match && match.status === 'finished'),
            winner: match ? winnerName(match) : null,
          }
        })
        : []
      const finalMatch = playoffOf('final')[0]
      const semiWinners = semis.map((semi) => semi.winner)
      const finalTeams: [string, string] | null = playoffZone === 2 && rows.length >= 2
        ? [slotName(0, rows[0].team.name), slotName(1, rows[1].team.name)]
        : semis.length === 2 && semiWinners.every(Boolean) ? [semiWinners[0] as string, semiWinners[1] as string] : null
      const final = {
        left: { name: finalMatch ? finalMatch.local_team_name : finalTeams?.[0] ?? 'Por definir', score: finalMatch ? finalMatch.local_score : null },
        right: { name: finalMatch ? finalMatch.visitor_team_name : finalTeams?.[1] ?? 'Por definir', score: finalMatch ? finalMatch.visitor_score : null },
        finished: Boolean(finalMatch && finalMatch.status === 'finished'),
        winner: finalMatch ? winnerName(finalMatch) : null,
      }
      const champion = final.finished ? final.winner : null
      const nextDate = Math.min(...own.filter((match) => match.status !== 'finished').map((match) => match.date_number))
      const nextMatches = Number.isFinite(nextDate) ? own.filter((match) => match.date_number === nextDate && match.status !== 'finished')
        .sort((left, right) => (left.scheduled_time || '').localeCompare(right.scheduled_time || ''))
        .map((match) => ({
          local: match.local_team_name,
          visitor: match.visitor_team_name,
          detail: [match.scheduled_time?.slice(0, 5), match.court_number ? `Cancha ${match.court_number}` : ''].filter(Boolean).join(' · '),
        })) : []
      const nextCalendar = own.find((match) => match.date_number === nextDate)?.calendar_date || null
      const latestAdjustmentByTeam = new Map<string, AdjustmentHistory>()
      for (const adj of adjustmentHistory.filter((h) => h.division_id === divisionId)) {
        if (!latestAdjustmentByTeam.has(adj.team_id) || new Date(adj.created_at) > new Date(latestAdjustmentByTeam.get(adj.team_id)!.created_at)) {
          latestAdjustmentByTeam.set(adj.team_id, adj)
        }
      }
      return {
        id: divisionId,
        name: divisionName || 'División',
        rows,
        started,
        lastDate,
        finished: finished.length,
        total: own.length,
        cutLabel,
        zone: divisionZone,
        zoneLabel: isFootball ? 'Zona de clasificación' : divisionZone === 2 ? 'Clasifican a la final' : 'Clasifican a semifinales',
        projectionTitle: divisionZone === 2 ? 'Camino a la final' : 'Camino a semifinales',
        projection,
        leagueDone,
        playoffZone,
        seeds,
        quarters,
        semis,
        final,
        champion,
        divisionName: divisionName,
        nextDateLabel: Number.isFinite(nextDate) ? `Fecha ${nextDate}${nextCalendar ? ` · ${shortDate(nextCalendar)}` : ''}` : '',
        nextMatches,
        adjustments: rows.filter((row) => row.adjustment).map((row) => {
          const latest = latestAdjustmentByTeam.get(row.team.id)
          return {
            team: row.team.name,
            amount: row.adjustment,
            reason: latest?.reason || adjustments.find((item) => item.division_id === divisionId && item.team_id === row.team.id)?.reason || '',
          }
        }),
      }
    }
  const selectedName = divisions.find(([id]) => id === selectedDivisionId)?.[1] || 'División'
  const current = divisionSummary(selectedDivisionId, selectedName)
  const scoringPoints = pointValues ?? (isFootball ? { win: 3, draw: 1, loss: 0 } : { win: 4, draw: 2, loss: 0 })
  const scoring: [string, string][] = [['Victoria', String(scoringPoints.win)], ['Empate', String(scoringPoints.draw)], ['Derrota', String(scoringPoints.loss)]]
  const tiebreakLabel = (tiebreakers.filter((item) => item !== 'points').map((item) => tiebreakNames[item]?.[isFootball ? 1 : 0]).filter(Boolean).join(', ')
      || (isFootball ? 'diferencia de goles, goles a favor' : 'diferencia de puntos, puntos a favor'))

  return {
    divisionSummary,
    selectedName,
    current,
    scoringPoints,
    scoring,
    tiebreakLabel,
  }
}
