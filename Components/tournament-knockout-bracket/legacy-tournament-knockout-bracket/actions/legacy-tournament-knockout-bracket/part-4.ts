import type { useLegacytournamentknockoutbracketState } from '../../_hooks/use-legacy-tournament-knockout-bracket-state';
import type { createLegacytournamentknockoutbracketPart1 } from './part-1';
import type { createLegacytournamentknockoutbracketPart2 } from './part-2';
import type { createLegacytournamentknockoutbracketPart3 } from './part-3';

export function createLegacytournamentknockoutbracketPart4(ctx: ReturnType<typeof useLegacytournamentknockoutbracketState> & ReturnType<typeof createLegacytournamentknockoutbracketPart1> & ReturnType<typeof createLegacytournamentknockoutbracketPart2> & ReturnType<typeof createLegacytournamentknockoutbracketPart3>) {
  const { teams, matches, events, stages, bracketMatches, selectedDivision, setMessage, teamById } = ctx

  // Genera el PDF de la llave visible y conserva sus rondas por división.
    function printBracket() {
      const printWindow = window.open('', '_blank', 'width=1000,height=900')
      if (!printWindow) {
        setMessage('Permite las ventanas emergentes para generar el PDF.')
        return
      }
      const columns = stages.map((stage) => {
        const cards = (matchesByStage.get(stage.id) || []).map((match) => {
          const local = match.local_team_id
            ? teamById.get(match.local_team_id)?.name
            : match.local_source || 'Por definir'
          const visitor = match.visitor_team_id
            ? teamById.get(match.visitor_team_id)?.name
            : match.visitor_source || 'Por definir'
          const sourceMatch = match.source_match_id
            ? matches.find((item) => item.id === match.source_match_id)
            : null
          const scoreVisible = sourceMatch
            && ['live', 'finished'].includes(sourceMatch.status)
          const sourceEvents = sourceMatch
            ? events.filter((event) => event.match_id === sourceMatch.id
              && event.event_type === 'penalty_kick'
              && !event.is_corrected)
            : []
          const localPenaltyPoints = sourceEvents
            .filter((event) => event.team_id === sourceMatch?.local_team_id)
            .reduce((total, event) => total + (event.points || 0), 0)
          const visitorPenaltyPoints = sourceEvents
            .filter((event) => event.team_id === sourceMatch?.visitor_team_id)
            .reduce((total, event) => total + (event.points || 0), 0)
          const localScore = scoreVisible
            ? `<strong class="score">${sourceMatch.local_score}</strong>`
            : ''
          const visitorScore = scoreVisible
            ? `<strong class="score">${sourceMatch.visitor_score}</strong>`
            : ''
          const localPenalty = localPenaltyPoints > 0
            ? `<span class="detail">Penales: ${localPenaltyPoints}</span>`
            : ''
          const visitorPenalty = visitorPenaltyPoints > 0
            ? `<span class="detail">Penales: ${visitorPenaltyPoints}</span>`
            : ''
          const shootoutVisible = sourceMatch
            && sourceMatch.shootout_local_score != null
            && sourceMatch.shootout_visitor_score != null
          const shootout = shootoutVisible
            ? `<p class="shootout">Tanda: ${sourceMatch.shootout_local_score}`
              + ` - ${sourceMatch.shootout_visitor_score}</p>`
            : ''
          return `<div class="match"><div><span>${local}</span>${localScore}`
            + `${localPenalty}</div><div><span>${visitor}</span>${visitorScore}`
            + `${visitorPenalty}</div>${shootout}</div>`
        }).join('')
        return `<section><h2>${stage.name}</h2>${cards}</section>`
      }).join('')
      printWindow.document.write(`<!doctype html><html lang="es"><head><meta charset="utf-8" />
        <title>Llave de eliminación</title><style>
        @page { size: A4 landscape; margin: 12mm; } * { box-sizing: border-box; }
        body { margin: 0; color: #102030; font-family: Arial, sans-serif; }
        header { display: flex; justify-content: space-between; align-items: center; }
        header img { width: 42mm; height: 18mm; object-fit: contain; }
        h1 { margin: 8mm 0 2mm; text-align: center; font-size: 24px; }
        .subtitle { text-align: center; color: #506070; }
        .bracket { display: grid; grid-template-columns: repeat(${stages.length}, 1fr);
          gap: 8mm; margin-top: 12mm; align-items: start; }
        section h2 { border-bottom: 2px solid #102030; padding-bottom: 3mm;
          text-align: center; font-size: 13px; text-transform: uppercase; }
        .match { margin: 8mm 0; border: 1px solid #9db0c2; break-inside: avoid; }
        .match > div { display: flex; flex-wrap: wrap; align-items: center;
          justify-content: space-between; gap: 2mm; padding: 3mm;
          border-bottom: 1px solid #d2dce5; font-size: 11px; }
        .match > div + div { border-bottom: 0; }
        .score { font-size: 15px; font-weight: 700; }
        .detail { width: 100%; color: #506070; font-size: 9px; }
        .shootout { margin: 0; padding: 2mm 3mm; color: #7a4d00;
          background: #fff2cc; font-size: 9px; font-weight: 700; }
        </style></head><body><header>
         <img src="${window.location.origin}/MarcaAthlonX/MarcaNegro.svg" alt="AthlonX" /></header>
        <h1>Llave de eliminación directa</h1>
        <p class="subtitle">División ${selectedDivision} · AthlonX</p>
        <main class="bracket">${columns}</main></body></html>`)
      printWindow.document.close()
      printWindow.focus()
      window.setTimeout(() => {
        printWindow.print()
        printWindow.close()
      }, 400)
    }
  const matchesByStage = new Map(stages.map((stage) => [
      stage.id,
      bracketMatches.filter((match) => match.stage_id === stage.id),
    ]))
  const finalStage = stages[stages.length - 1]
  const finalMatch = finalStage ? matchesByStage.get(finalStage.id)?.[0] : null
  const champion = finalMatch?.winner_team_id ? teamById.get(finalMatch.winner_team_id) : null
  const selectedDivisionTeams = teams.filter((team) => team.division_id === selectedDivision)

  return {
    printBracket,
    matchesByStage,
    finalStage,
    finalMatch,
    champion,
    selectedDivisionTeams,
  }
}
