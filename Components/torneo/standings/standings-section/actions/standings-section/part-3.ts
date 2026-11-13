import { supabase } from '../../../../../../lib/supabase'
import { compactHtml, downloadBlob, initialsOf, officialHtml, openPrintWindow, shareImage, PrintDivision, PrintDocument, PrintOptions } from '../../../../../../lib/standings-print'
import { AdjustmentHistory, PdfDesign, StandingAdjustment } from '../../../types'
import type { useStandingssectionState } from '../../_hooks/use-standings-section-state'
import type { createStandingssectionPart1 } from './part-1'
import type { createStandingssectionPart2 } from './part-2'

export function createStandingssectionPart3(ctx: ReturnType<typeof useStandingssectionState> & ReturnType<typeof createStandingssectionPart1> & ReturnType<typeof createStandingssectionPart2>) {
  const {
    tournament,
    selectedDivisionId,
    adjustments,
    setAdjustments,
    setAdjustmentHistory,
    organizationLogo,
    setPanel,
    draftAdjustments,
    setDraftAdjustments,
    reason,
    setReason,
    password,
    setPassword,
    setSaving,
    setMessage,
    pdfDesign,
    pdfOptions,
    setGenerating,
    isFootball,
    divisions,
    zone,
    pdfScope,
    divisionSummary,
    current,
    scoring,
    tiebreakLabel,
  } = ctx

  const scored = isFootball ? ['GF', 'GC'] : ['PF', 'PC']
  const shownZone = current.started ? current.zone : 0
  const hasAdjustments = current.adjustments.length > 0
  function openPanel(next: 'pdf' | 'adjust') {
    setMessage(null)
    if (next === 'adjust') {
      setDraftAdjustments(Object.fromEntries(current.rows.map((row) => [row.team.id, row.adjustment])))
      setReason('')
      setPassword('')
    }
    setPanel((value) => (value === next ? null : next))
  }
  async function saveAdjustments() {
    if (!supabase || !selectedDivisionId) return
    if (!reason.trim()) return setMessage({ tone: 'warning', text: 'Indica el motivo del ajuste.' })
    if (reason.trim().length < 3) return setMessage({ tone: 'warning', text: 'El motivo debe tener al menos 3 caracteres.' })
    if (!password) return setMessage({ tone: 'warning', text: 'Escribe la contraseña de la cuenta organizadora.' })
    setSaving(true)
    try {
      const { data: userData } = await supabase.auth.getUser()
      if (!userData.user?.email) return setMessage({ tone: 'warning', text: 'No se pudo identificar la cuenta.' })
      const { error: authError } = await supabase.auth.signInWithPassword({ email: userData.user.email, password })
      if (authError) return setMessage({ tone: 'warning', text: 'La contraseña no es correcta.' })
      const { error } = await supabase.rpc('save_tournament_standing_adjustments', {
        p_tournament_id: tournament.id,
        p_division_id: selectedDivisionId,
        p_adjustments: current.rows.map((row) => ({ team_id: row.team.id, points_adjustment: Number(draftAdjustments[row.team.id] || 0) })),
        p_reason: reason.trim(),
      })
      if (error) return setMessage({ tone: 'warning', text: error.message })
      const [{ data: adjustmentsData }, { data: historyData }] = await Promise.all([
        supabase.from('tournament_standing_adjustments').select('division_id, team_id, points_adjustment, reason').eq('tournament_id', tournament.id),
        supabase
          .from('tournament_standing_adjustment_history')
          .select('id, division_id, team_id, points_adjustment, reason, created_at, created_by')
          .eq('tournament_id', tournament.id)
          .order('created_at', { ascending: false }),
      ])
      setAdjustments((adjustmentsData ?? []) as StandingAdjustment[])
      setAdjustmentHistory((historyData ?? []) as AdjustmentHistory[])
      setPanel(null)
      setPassword('')
      setReason('')
      setMessage({ tone: 'success', text: 'Ajustes guardados y registrados en el historial.' })
    } finally {
      setSaving(false)
    }
  }
  function printDocument(): PrintDocument {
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
      subtitle: [tournament.modality?.name, tournament.season ? `Temporada ${tournament.season}` : '', tournament.athlonx_code ? `Código ${tournament.athlonx_code}` : ''].filter(Boolean).join(' · '),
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
  async function generate() {
    const doc = printDocument()
    if (!doc.divisions.length) return
    setGenerating(true)
    try {
      if (pdfDesign === 'compartir') {
        for (const division of doc.divisions) {
          const blob = await shareImage(doc, division)
          if (!blob) return setMessage({ tone: 'warning', text: 'No se pudo crear la imagen. Inténtalo de nuevo.' })
          downloadBlob(blob, `${tournament.name} - ${division.name}.png`.replace(/[\\/:*?"<>|]/g, ''))
        }
        setMessage({ tone: 'success', text: doc.divisions.length > 1 ? `Se descargaron ${doc.divisions.length} imágenes.` : 'Imagen descargada.' })
      } else if (!openPrintWindow(pdfDesign === 'oficial' ? officialHtml(doc) : compactHtml(doc))) {
        return setMessage({ tone: 'warning', text: 'Permite las ventanas emergentes para generar el PDF.' })
      }
      setPanel(null)
    } finally {
      setGenerating(false)
    }
  }
  const scopeCount = pdfScope === 'current' ? 1 : divisions.length
  const outputLabel =
    pdfDesign === 'compartir'
      ? `Se descarga${scopeCount > 1 ? 'n' : ''} ${scopeCount} imagen${scopeCount > 1 ? 'es' : ''} PNG de 1080 × 1350`
      : pdfDesign === 'compacto'
        ? `Se genera 1 documento A4 con ${scopeCount} división${scopeCount > 1 ? 'es' : ''}`
        : `Se genera${scopeCount > 1 ? 'n' : ''} ${scopeCount} hoja${scopeCount > 1 ? 's' : ''} A4${scopeCount > 1 ? ` · ${divisions.map(([, name]) => name).join(', ')}` : ''}`
  const designs: [PdfDesign, string, string][] = [
    ['oficial', 'Oficial', 'A4 vertical · una división por hoja'],
    ['compacto', 'Compacto', 'A4 · todas en una hoja'],
    ['compartir', 'Para compartir', 'Imagen 1080 × 1350 · redes'],
  ]
  const includeOptions: [keyof PrintOptions, string][] = [
    ['recent', 'Últimos resultados'],
    ['notes', 'Ajustes y notas'],
    ['zone', 'Zona de clasificación'],
    ['next', 'Próxima fecha'],
  ]

  return {
    scored,
    shownZone,
    hasAdjustments,
    openPanel,
    saveAdjustments,
    printDocument,
    generate,
    scopeCount,
    outputLabel,
    designs,
    includeOptions,
  }
}
