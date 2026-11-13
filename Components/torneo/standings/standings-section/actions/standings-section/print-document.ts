import { initialsOf, PrintDivision, PrintDocument } from '../../../../../../lib/standings-print'
import type { useStandingssectionState } from '../../_hooks/use-standings-section-state'
import type { createStandingssectionPart2 } from './part-2'

type PrintContext = ReturnType<typeof useStandingssectionState> & ReturnType<typeof createStandingssectionPart2>

// Documento de impresión de las divisiones del alcance elegido: filas, escudo, textos y opciones.
export function buildPrintDocument(ctx: PrintContext): PrintDocument {
  const { tournament, selectedDivisionId, divisions, organizationLogo, pdfScope, pdfOptions, divisionSummary, isFootball, scoring, tiebreakLabel } = ctx
    const scope = pdfScope === 'current' ? divisions.filter(([id]) => id === selectedDivisionId) : divisions
    const organizationName = tournament.organization?.name || tournament.organizer_team?.name || 'Torneo independiente'
    const now = new Date()
    const printDivisions: PrintDivision[] = scope.map(([id, name]) => {
      const summary = divisionSummary(id, name)
      return {
        name: summary.name,
        rows: summary.rows.map((row) => ({
          name: row.team.name,
          logoUrl: row.team.logo_url,
          played: row.played,
          wins: row.wins,
          draws: row.draws,
          losses: row.losses,
          pointsFor: row.pointsFor,
          pointsAgainst: row.pointsAgainst,
          points: row.totalPoints,
          adjustment: row.adjustment,
          recent: row.recent,
        })),
        zone: summary.zone,
        zoneLabel: summary.zoneLabel,
        cutLabel: summary.cutLabel,
        progressLabel: `${summary.finished} de ${summary.total}`,
        started: summary.started,
        adjustments: summary.adjustments,
        projectionTitle: summary.projectionTitle,
        projection: summary.projection,
        nextDateLabel: summary.nextDateLabel,
        nextMatches: summary.nextMatches,
      }
    })
    return {
      tournamentName: tournament.name,
      organizationName,
      subtitle: [
        tournament.modality?.name,
        tournament.season ? `Temporada ${tournament.season}` : '',
        tournament.athlonx_code ? `Código ${tournament.athlonx_code}` : '',
      ].filter(Boolean).join(' · '),
      // Escudo de la liga: logo de la organización; sin logo, el escudo de la UPR que ya usaba el PDF.
      crestUrl: organizationLogo || tournament.cover_url || `${window.location.origin}/upr-escudo.png`,
      monogram: initialsOf(tournament.name),
      isFootball,
      scoring,
      tiebreakLabel,
      updatedLabel: new Intl.DateTimeFormat('es-PA', { day: 'numeric', month: 'short', year: 'numeric' }).format(now),
      printedLabel: `Impreso el ${new Intl.DateTimeFormat('es-PA', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(now)}`,
      divisions: printDivisions,
      options: pdfOptions,
    }
}
