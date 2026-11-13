'use client'

import { Clock3 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react'
import { supabase } from '../../../lib/supabase'
import { StyledSelect } from '../../styled-select'
import { CallupEditorWithPickerV2 } from '../callup-editor-with-picker-v2';
import { CountdownCard } from '../countdown-card';
import { OwnerDeadlineManager } from '../owner-deadline-manager';
import { ReadOnlyCallups } from '../read-only-callups';
import { Callup, CallupPlayer, CallupRule, Division, FixtureDate, PendingSelection, RosterEntry, TeamStaff, TournamentMatch, TournamentTeam } from '../types';
import { UnsavedChangesDialog } from '../unsaved-changes-dialog';
import { defaultRule, displayStatus, formatFixtureDate, getFixtureDeadline, normalizeDivisionName, sameIds, toDateTimeLocal } from '../utils';

export function TournamentCallupsPanel({ tournamentId, divisions: _divisions, teams, matches, rosters, isOwner, initialMatchId, initialTeamId, readOnly = false, managedTeamId, tournamentStartDate }: { tournamentId: string; divisions: Division[]; teams: TournamentTeam[]; matches: TournamentMatch[]; rosters: RosterEntry[]; isOwner: boolean; initialMatchId?: string; initialTeamId?: string; readOnly?: boolean; managedTeamId?: string; tournamentStartDate?: string | null }) {
  const fixtureDates = useMemo<FixtureDate[]>(() => {
    const grouped = new Map<string, FixtureDate>()
    matches.forEach((match) => {
      const current = grouped.get(match.fixture_id) || { fixtureId: match.fixture_id, dateNumber: match.date_number, calendarDate: match.calendar_date, callupDeadlineAt: null, matches: [] }
      current.matches.push(match)
      grouped.set(match.fixture_id, current)
    })
    return [...grouped.values()].sort((left, right) => left.dateNumber - right.dateNumber)
  }, [matches])
  const initialFixture = fixtureDates.find((fixture) => fixture.matches.some((match) => match.id === initialMatchId)) || fixtureDates[0]
  const [rule, setRule] = useState<CallupRule>({ ...defaultRule, tournament_id: tournamentId })
  const [callups, setCallups] = useState<Callup[]>([])
  const [callupPlayers, setCallupPlayers] = useState<CallupPlayer[]>([])
  const [teamStaff, setTeamStaff] = useState<TeamStaff[]>([])
  const [tournamentName, setTournamentName] = useState('AthlonX')
  const [manageableTeamIds, setManageableTeamIds] = useState<string[]>([])
  const [staffTeamIds, setStaffTeamIds] = useState<string[]>([])
  const [isTournamentCreator, setIsTournamentCreator] = useState(false)
  const [selectedDateNumber, setSelectedDateNumber] = useState(initialFixture?.dateNumber || 0)
  const [selectedTeamId, setSelectedTeamId] = useState(initialTeamId || '')
  const [selectedDivisionId, setSelectedDivisionId] = useState('')
  const [selectedPlayerIds, setSelectedPlayerIds] = useState<string[]>([])
  const [playerShirtNumbers, setPlayerShirtNumbers] = useState<Record<string, string>>({})
  const [inactivePlayerId, setInactivePlayerId] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [fixtureDeadlines, setFixtureDeadlines] = useState<Record<string, string | null>>({})
  const [deadlineDraft, setDeadlineDraft] = useState('')
  const [deadlineSaving, setDeadlineSaving] = useState(false)
  const [editingList, setEditingList] = useState(false)
  const [pendingSelection, setPendingSelection] = useState<PendingSelection | null>(null)
  // The organizer-only controls must be based on the persisted tournament creator,
  // not on a permission hint passed by a parent view.
  const canManageTournament = Boolean(isOwner && isTournamentCreator)
  const viewOnly = readOnly || (!managedTeamId && !canManageTournament)
  const canManageDeadline = Boolean(canManageTournament && !managedTeamId && !readOnly)

  const selectedFixture = fixtureDates.find((fixture) => fixture.dateNumber === selectedDateNumber) || fixtureDates[0] || null
  const dateTeamIds = selectedFixture ? Array.from(new Set(selectedFixture.matches.flatMap((match) => [match.local_team_id, match.visitor_team_id]))) : []
  const dateTeams = dateTeamIds.flatMap((teamId) => teams.filter((team) => team.id === teamId))
  const visibleTeams = (canManageTournament ? dateTeams : dateTeams.filter((team) => manageableTeamIds.includes(team.id))).filter((team) => !managedTeamId || team.id === managedTeamId)
  const selectedTeam = visibleTeams.find((team) => team.id === selectedTeamId && (!selectedDivisionId || team.division_id === selectedDivisionId)) || visibleTeams[0] || null
  const selectedCallup = callups.find((callup) => callup.fixture_id === selectedFixture?.fixtureId && callup.team_id === selectedTeam?.id && callup.division_id === selectedTeam?.division_id)
  const calculatedDeadline = getFixtureDeadline(selectedFixture, tournamentStartDate, rule.lock_hours_before, selectedFixture ? fixtureDeadlines[selectedFixture.fixtureId] : null)
  const fixtureDeadline = (selectedFixture ? fixtureDeadlines[selectedFixture.fixtureId] : null) || callups.filter((callup) => callup.fixture_id === selectedFixture?.fixtureId && (!selectedTeam || callup.team_id === selectedTeam.id) && (!selectedTeam || callup.division_id === selectedTeam.division_id)).map((callup) => callup.deadline_at).sort()[0] || calculatedDeadline
  const eligiblePlayers = selectedTeam ? rosters.filter((player) => player.team_id === selectedTeam.id && (player.division_id === selectedTeam.division_id || normalizeDivisionName(player.division_name) === normalizeDivisionName(selectedTeam.division_name))) : []
  const isBeforeDeadline = !fixtureDeadline || new Date(fixtureDeadline).getTime() > Date.now() || selectedCallup?.status === 'reopened'
  const canManagePlayers = Boolean(selectedTeam && (canManageTournament || manageableTeamIds.includes(selectedTeam.id)) && isBeforeDeadline)
  const canEditSelection = Boolean(canManagePlayers && (!selectedCallup || selectedCallup.status !== 'submitted' || editingList))
  const canSubmit = Boolean(canEditSelection && (!selectedCallup || selectedCallup.status !== 'submitted'))
  const savedPlayerIds = callupPlayers.filter((player) => player.callup_id === selectedCallup?.id && player.state !== 'no_participante').map((player) => player.player_id)
  const savedPlayerShirtNumbers = Object.fromEntries(callupPlayers.filter((player) => player.callup_id === selectedCallup?.id && player.state !== 'no_participante' && player.shirt_number !== null).map((player) => [player.player_id, String(player.shirt_number)]))
  const hasUnsavedShirtNumbers = selectedPlayerIds.some((playerId) => (playerShirtNumbers[playerId] || '') !== (savedPlayerShirtNumbers[playerId] || ''))
  const hasUnsavedChanges = Boolean(canManagePlayers && (!sameIds(selectedPlayerIds, savedPlayerIds) || hasUnsavedShirtNumbers))
  const canMarkInactive = Boolean(selectedCallup && selectedTeam && (canManageTournament || staffTeamIds.includes(selectedTeam.id)) && selectedPlayerIds.length === rule.max_players && selectedCallup.status !== 'locked' && fixtureDeadline && (new Date(fixtureDeadline).getTime() <= Date.now() || selectedCallup.status === 'reopened'))
  const counts = useMemo(() => callups.reduce((summary, callup) => { const status = displayStatus(callup); if (status === 'Enviada') summary.submitted += 1; else if (status === 'Bloqueada') summary.locked += 1; else if (status === 'En edición' || status === 'Reabierta') summary.editing += 1; else summary.pending += 1; return summary }, { pending: 0, editing: 0, submitted: 0, locked: 0 }), [callups])

  async function loadCallups() {
    if (!supabase) return
    setLoading(true)
    setIsTournamentCreator(false)
    const { data: userData } = await supabase.auth.getUser()
    if (!userData.user) { setError('Debes iniciar sesión para consultar convocatorias.'); setLoading(false); return }
    const [ruleResult, callupResult, membershipResult, fixtureResult, tournamentResult] = await Promise.all([
      supabase.from('tournament_callup_rules').select('tournament_id, max_players, active_players, inactive_players, lock_hours_before').eq('tournament_id', tournamentId).maybeSingle(),
      supabase.from('tournament_fixture_callups').select('id, tournament_id, fixture_id, team_id, division_id, status, deadline_at, submitted_at, non_participant_player_id, reopen_reason').eq('tournament_id', tournamentId),
      supabase.from('team_user_memberships').select('team_id, role').eq('user_id', userData.user.id).eq('status', 'active').in('role', ['owner', 'directivo', 'entrenador', 'staff']),
      supabase.from('fixtures').select('id, callup_deadline_at').eq('tournament_id', tournamentId),
      supabase.from('tournaments').select('created_by, name').eq('id', tournamentId).maybeSingle(),
    ])
    const callupIds = (callupResult.data ?? []).map((callup) => callup.id)
    const playerResult = callupIds.length ? await supabase.from('tournament_fixture_callup_players').select('callup_id, player_id, state, shirt_number').in('callup_id', callupIds) : { data: [], error: null }
    if (ruleResult.error || callupResult.error || playerResult.error || fixtureResult.error) { setError(ruleResult.error?.message || callupResult.error?.message || playerResult.error?.message || fixtureResult.error?.message || 'No se pudieron cargar las convocatorias.'); setLoading(false); return }
    const nextRule = (ruleResult.data as CallupRule | null) || { ...defaultRule, tournament_id: tournamentId }
    setRule(nextRule)
    setCallups((callupResult.data ?? []) as Callup[])
    setCallupPlayers((playerResult.data ?? []) as CallupPlayer[])
    setTournamentName(tournamentResult.data?.name || 'AthlonX')
    setFixtureDeadlines(Object.fromEntries((fixtureResult.data ?? []).map((fixture) => [fixture.id, fixture.callup_deadline_at || null])))
    setManageableTeamIds((membershipResult.data ?? []).map((membership) => membership.team_id))
    setStaffTeamIds((membershipResult.data ?? []).filter((membership) => membership.role === 'staff').map((membership) => membership.team_id))
    setIsTournamentCreator(!tournamentResult.error && tournamentResult.data?.created_by === userData.user.id)
    setError('')
    setLoading(false)
  }

  useEffect(() => { void loadCallups() }, [tournamentId])

  // Carga el cuerpo técnico activo del equipo seleccionado para la lista oficial.
  useEffect(() => {
    let active = true

    async function loadTeamStaff() {
      if (!supabase || !selectedTeam?.id) {
        setTeamStaff([])
        return
      }
      const { data: members } = await supabase.rpc('get_team_members_for_manager', {
        p_team_id: selectedTeam.id,
      })
      if (!active) return
      setTeamStaff((members ?? []).filter((member) => (
        member.role === 'entrenador' || member.role === 'staff'
      )).map((member) => ({
        user_id: member.user_id,
        full_name: member.full_name || 'Perfil sin nombre',
        role: member.role as TeamStaff['role'],
        role_label: member.role_label,
      })))
    }

    void loadTeamStaff()
    return () => { active = false }
  }, [selectedTeam?.id])

  useEffect(() => {
    const nextFixture = fixtureDates.find((fixture) => fixture.matches.some((match) => match.id === initialMatchId))
    if (nextFixture && selectedDateNumber !== nextFixture.dateNumber) setSelectedDateNumber(nextFixture.dateNumber)
    if (!selectedFixture && fixtureDates[0]) setSelectedDateNumber(fixtureDates[0].dateNumber)
  }, [fixtureDates, initialMatchId, selectedDateNumber, selectedFixture])

  useEffect(() => {
    const current = visibleTeams.find((team) => team.id === selectedTeamId && team.division_id === selectedDivisionId)
    if (!current) {
      setSelectedTeamId(visibleTeams[0]?.id || '')
      setSelectedDivisionId(visibleTeams[0]?.division_id || '')
    }
  }, [selectedDivisionId, selectedTeamId, visibleTeams])

  useEffect(() => {
    const current = callups.find((callup) => callup.fixture_id === selectedFixture?.fixtureId && callup.team_id === selectedTeam?.id && callup.division_id === selectedTeam?.division_id)
    const currentPlayers = callupPlayers.filter((player) => player.callup_id === current?.id && player.state !== 'no_participante')
    setSelectedPlayerIds(currentPlayers.map((player) => player.player_id))
    setPlayerShirtNumbers(Object.fromEntries(currentPlayers.filter((player) => player.shirt_number !== null).map((player) => [player.player_id, String(player.shirt_number)])))
    setInactivePlayerId(current?.non_participant_player_id || '')
  }, [callupPlayers, callups, selectedFixture?.fixtureId, selectedTeam?.division_id, selectedTeam?.id])

  useEffect(() => {
    setDeadlineDraft(fixtureDeadline ? toDateTimeLocal(fixtureDeadline) : '')
  }, [fixtureDeadline, selectedFixture?.fixtureId])

  useEffect(() => {
    if (!hasUnsavedChanges) return
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault()
      event.returnValue = ''
    }
    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => window.removeEventListener('beforeunload', handleBeforeUnload)
  }, [hasUnsavedChanges])

  function applyPendingSelection(selection: PendingSelection) {
    if (selection.kind === 'date') setSelectedDateNumber(Number(selection.value))
    else setSelectedDivisionId(selection.value)
    setPendingSelection(null)
    setEditingList(false)
  }

  function requestSelectionChange(selection: PendingSelection) {
    const currentValue = selection.kind === 'date' ? String(selectedDateNumber) : selectedDivisionId
    if (selection.value === currentValue || !hasUnsavedChanges) {
      if (selection.kind === 'date') setSelectedDateNumber(Number(selection.value))
      else setSelectedDivisionId(selection.value)
      return
    }
    setPendingSelection(selection)
  }

  function downloadCurrentList() {
    if (!selectedTeam || !selectedFixture) return
    const selectedPlayers = eligiblePlayers.filter((player) => selectedPlayerIds.includes(player.player_id))
    const content = [
      `AthlonX - ${selectedTeam.name}`,
      `Fecha ${selectedFixture.dateNumber} - ${selectedTeam.division_name}`,
      '',
      ...selectedPlayers.map((player, index) => `${index + 1}. ${player.full_name} (#${playerShirtNumbers[player.player_id] || '--'})`),
    ].join('\n')
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `convocatoria-fecha-${selectedFixture.dateNumber}-${selectedTeam.name.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}.txt`
    anchor.click()
    URL.revokeObjectURL(url)
  }

  // Genera el PDF oficial de la convocatoria seleccionada.
  function printCurrentList() {
    if (!selectedTeam || !selectedFixture) return
    const selectedPlayers = eligiblePlayers.filter((player) => selectedPlayerIds.includes(player.player_id))
    if (!selectedPlayers.length) {
      setError('Selecciona al menos un jugador antes de generar el PDF.')
      return
    }
    const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (character) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;',
    }[character] || character))
    const generatedDate = new Intl.DateTimeFormat('es-PA', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(new Date())
    const calendarDate = selectedFixture.calendarDate
      ? new Intl.DateTimeFormat('es-PA', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        }).format(new Date(`${selectedFixture.calendarDate}T12:00:00`))
      : 'Fecha por definir'
    const staffMarkup = teamStaff.length
      ? teamStaff.map((member) => {
          const label = member.role_label
            || (member.role === 'entrenador' ? 'Entrenador' : 'Entrenador asistente')
          return `<div class="staff-row"><strong>${escapeHtml(label)}</strong>
            <span>${escapeHtml(member.full_name)}</span></div>`
        }).join('')
      : '<p class="empty">Sin cuerpo técnico registrado.</p>'
    const playersMarkup = selectedPlayers.map((player, index) => `<tr>
      <td>${index + 1}</td>
      <td class="player-name">${escapeHtml(player.full_name)}</td>
      <td>${escapeHtml(player.position || 'Jugador')}</td>
      <td class="shirt-number">${escapeHtml(playerShirtNumbers[player.player_id] || '--')}</td>
    </tr>`).join('')
    const printWindow = window.open('', '_blank', 'width=900,height=1100')
    if (!printWindow) {
      setError('Permite las ventanas emergentes para generar el PDF.')
      return
    }
    printWindow.document.write(`<!doctype html><html lang="es"><head>
      <meta charset="utf-8" />
      <title>Lista de convocados - ${escapeHtml(selectedTeam.name)}</title>
      <style>
        @page { size: A4; margin: 0; }
        * { box-sizing: border-box; }
        body { margin: 0; background: #fff; color: #10151b; }
        .page { width: 210mm; min-height: 297mm; padding: 16mm 15mm; }
        .logos { display: flex; justify-content: space-between; align-items: flex-start; }
        .logos img:first-child { width: 46mm; height: 18mm; object-fit: contain; }
        .logos img:last-child { width: 38mm; height: 20mm; object-fit: contain; }
        h1 { margin: 10mm 0 2mm; text-align: center; font: 700 24px Arial, sans-serif; }
        h2 { margin: 10mm 0 3mm; border-bottom: 2px solid #122436; padding-bottom: 3mm;
          font: 700 15px Arial, sans-serif; text-transform: uppercase; }
        .league { margin: 0; text-align: center; font: 15px Arial, sans-serif; }
        .meta { display: flex; justify-content: center; gap: 8mm; margin-top: 4mm;
          color: #40566b; font: 12px Arial, sans-serif; }
        .staff { margin-top: 10mm; border: 1px solid #c5d3df; padding: 4mm; }
        .staff-row { display: flex; gap: 4mm; padding: 2mm 0; font: 12px Arial, sans-serif; }
        .staff-row strong { width: 42mm; color: #4c8500; }
        .empty { margin: 0; color: #6b7f90; font: 12px Arial, sans-serif; }
        table { width: 100%; border-collapse: collapse; font: 11px Arial, sans-serif; }
        th { padding: 3mm 2mm; border-bottom: 2px solid #122436; text-align: left;
          font-weight: 700; }
        td { padding: 2.8mm 2mm; border-bottom: 1px solid #c5d3df; }
        th:not(.player-name), td:not(.player-name) { text-align: center; }
        .player-name { width: 48%; font-weight: 700; }
        .shirt-number { font-weight: 700; color: #4c8500; }
        .signature { margin-top: 35mm; width: 75mm; border-top: 1px solid #10151b;
          padding-top: 3mm; text-align: center; font: 12px Arial, sans-serif; }
        tr { break-inside: avoid; }
      </style>
    </head><body><main class="page">
      <div class="logos">
        <img src="${window.location.origin}/MarcaAthlonX/MarcaNegro.svg" alt="AthlonX" />
        <img src="${window.location.origin}/upr.png" alt="Organización" />
      </div>
      <h1>Lista de convocados</h1>
      <p class="league">${escapeHtml(tournamentName)}</p>
      <div class="meta"><span>${escapeHtml(selectedTeam.name)}</span>
        <span>Fecha ${selectedFixture.dateNumber}</span><span>${escapeHtml(selectedTeam.division_name)}</span></div>
      <p class="meta">Fecha de generación: ${escapeHtml(generatedDate)} · Jornada: ${escapeHtml(calendarDate)}</p>
      <section class="staff"><h2>Cuerpo técnico</h2>${staffMarkup}</section>
      <section><h2>Jugadores convocados</h2><table>
        <thead><tr><th>#</th><th class="player-name">Nombre</th><th>Posición</th>
          <th>Camiseta</th></tr></thead><tbody>${playersMarkup}</tbody>
      </table></section>
      <div class="signature">Firma del equipo</div>
    </main></body></html>`)
    printWindow.document.close()
    printWindow.focus()
    window.setTimeout(() => {
      printWindow.print()
      printWindow.close()
    }, 400)
  }

  async function saveCallup(submit: boolean) {
    if (!supabase || !selectedTeam || !selectedFixture) return false
    if (selectedPlayerIds.length > rule.max_players) { setError(`Selecciona como máximo ${rule.max_players} jugadores.`); return false }
    if (submit && selectedPlayerIds.length < 5) { setError('Debes seleccionar al menos 5 jugadores para enviar la convocatoria.'); return false }
    if (submit && !window.confirm(`¿Enviar la lista de ${selectedTeam.name} para la Fecha ${selectedFixture.dateNumber}? Después del cierre ya no podrás editarla.`)) return false
    setSaving(true)
    setError('')
    const { error: saveError } = await supabase.rpc('save_tournament_fixture_callup', { p_tournament_id: tournamentId, p_fixture_id: selectedFixture.fixtureId, p_team_id: selectedTeam.id, p_division_id: selectedTeam.division_id, p_player_ids: selectedPlayerIds, p_submit: submit, p_player_shirt_numbers: playerShirtNumbers })
    if (saveError) {
      const oldRpc = saveError.code === 'PGRST202' || /could not find the function|function public\.save_tournament_fixture_callup/i.test(saveError.message)
      const oldMinimumRule = /exactamente .* jugadores/i.test(saveError.message)
      const divisionMismatch = /Todos los jugadores deben pertenecer/i.test(saveError.message)
      setError(oldRpc || oldMinimumRule
        ? 'Supabase todavía usa la versión anterior de convocatorias. Ejecuta tournament-callup-minimum-and-shirt-number-migration.sql y vuelve a intentarlo.'
        : divisionMismatch
          ? 'La RPC de Supabase todavía valida la división con el identificador antiguo. Ejecuta nuevamente tournament-callup-minimum-and-shirt-number-migration.sql.'
          : saveError.message)
    }
    else { setMessage(submit ? 'Lista de la fecha enviada correctamente.' : 'Cambios guardados correctamente.'); setEditingList(false); await loadCallups() }
    setSaving(false)
    return !saveError
  }

  async function handlePendingAction(action: 'cancel' | 'download' | 'save') {
    if (!pendingSelection) return
    if (action === 'cancel') {
      setPendingSelection(null)
      return
    }
    const nextSelection = pendingSelection
    if (action === 'download') downloadCurrentList()
    if (action === 'save' && !(await saveCallup(false))) return
    applyPendingSelection(nextSelection)
  }

  async function saveDeadline() {
    if (!supabase || !selectedFixture || !canManageDeadline || !deadlineDraft) return
    const deadline = new Date(deadlineDraft)
    if (Number.isNaN(deadline.getTime())) {
      setError('Selecciona una fecha y hora de cierre válidas.')
      return
    }
    setDeadlineSaving(true)
    setError('')
    const { error: deadlineError } = await supabase.rpc('set_tournament_fixture_callup_deadline', {
      p_tournament_id: tournamentId,
      p_fixture_id: selectedFixture.fixtureId,
      p_deadline_at: deadline.toISOString(),
    })
    if (deadlineError) {
      setError(deadlineError.message)
    } else {
      setFixtureDeadlines((current) => ({ ...current, [selectedFixture.fixtureId]: deadline.toISOString() }))
      setMessage(`Cierre de la Fecha ${selectedFixture.dateNumber} guardado correctamente.`)
      await loadCallups()
    }
    setDeadlineSaving(false)
  }

  async function markInactive() {
    if (!supabase || !selectedCallup || !inactivePlayerId) return
    setSaving(true)
    setError('')
    const { error: markError } = await supabase.rpc('mark_tournament_fixture_callup_non_participant', { p_callup_id: selectedCallup.id, p_player_id: inactivePlayerId })
    if (markError) setError(markError.message)
    else { setMessage('Jugador 13 marcado como no participante.'); await loadCallups() }
    setSaving(false)
  }

  async function reopenCallup() {
    if (!supabase || !selectedCallup || !canManageTournament) return
    const reason = window.prompt('Escribe el motivo de la reapertura:')?.trim()
    if (!reason) return
    setSaving(true)
    setError('')
    const { error: reopenError } = await supabase.rpc('reopen_tournament_fixture_callup', { p_callup_id: selectedCallup.id, p_reason: reason })
    if (reopenError) setError(reopenError.message)
    else { setMessage('Convocatoria reabierta. El motivo quedó registrado.'); await loadCallups() }
    setSaving(false)
  }

  return (
    <section className="space-y-6 pt-6">
      <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-[.2em] text-[#b4ff45]">Listas de competencia</p>
          <h2 className="mt-2 font-display text-3xl uppercase">Convocatorias por fecha</h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-400">
            {canManageDeadline
              ? 'Define el cierre exacto de cada jornada y consulta su estado.'
              : viewOnly
                ? 'Consulta el tiempo disponible para editar las listas de cada jornada.'
                : 'Selecciona una fecha, división y prepara la lista de jugadores de tu equipo.'}
          </p>
        </div>
        {!viewOnly && !canManageDeadline && (
          <span className="inline-flex items-center gap-2 rounded-[5px] border border-[#31556b] px-3 py-2 text-xs font-bold text-slate-300">
            <Clock3 size={14} />
            Cierre: {rule.lock_hours_before} horas antes
          </span>
        )}
      </div>

      {loading && (
        <p className="rounded-[5px] border border-[#29485d] p-4 text-sm text-slate-400">
          Cargando convocatorias...
        </p>
      )}
      {message && (
        <p role="status" className="rounded-[5px] border border-[#b4ff45]/30 bg-[#b4ff45]/10 p-4 text-sm text-[#dfffba]">
          {message}
        </p>
      )}
      {error && (
        <p role="alert" className="rounded-[5px] border border-[#ff7d88]/40 bg-[#ff7d88]/10 p-4 text-sm text-[#ffb0b7]">
          {error}
        </p>
      )}

      {!fixtureDates.length ? (
        <div className="rounded-[5px] border border-dashed border-[#31556b] p-6 text-sm text-slate-400">
          Primero genera el fixture para poder consultar las convocatorias.
        </div>
      ) : canManageDeadline ? (
        <OwnerDeadlineManager
          fixtureDates={fixtureDates}
          selectedFixture={selectedFixture}
          selectedDateNumber={selectedDateNumber}
          setSelectedDateNumber={setSelectedDateNumber}
          deadline={fixtureDeadline}
          deadlineDraft={deadlineDraft}
          setDeadlineDraft={setDeadlineDraft}
          saving={deadlineSaving}
          onSave={saveDeadline}
        />
      ) : viewOnly ? (
        <ReadOnlyCallups
          fixtureDates={fixtureDates}
          selectedFixture={selectedFixture}
          selectedDateNumber={selectedDateNumber}
          setSelectedDateNumber={setSelectedDateNumber}
          deadline={fixtureDeadline}
        />
      ) : (
        <>
          <p className="rounded-[5px] border border-[#31556b] bg-[#07131e] p-4 text-sm text-slate-300">
            Una vez que termine el tiempo de convocatorias configurado por el organizador, las listas se bloquearán automáticamente.
          </p>
          <CountdownCard deadline={fixtureDeadline} />
          <div className="rounded-[5px] border border-[#29485d] bg-[#07131e] p-4 sm:p-6">
            <div>
              <StyledSelect
                label="Fecha o jornada"
                value={String(selectedFixture?.dateNumber || '')}
                onChange={(value) => requestSelectionChange({ kind: 'date', value })}
                options={fixtureDates.map((fixture) => ({
                  value: String(fixture.dateNumber),
                  label: formatFixtureDate(fixture),
                }))}
              />
              {managedTeamId && (
                <StyledSelect
                  label="División"
                  value={selectedTeam?.division_id || ''}
                  onChange={(value) => requestSelectionChange({ kind: 'division', value })}
                  options={visibleTeams
                    .filter((team, index, list) => list.findIndex((item) => item.division_id === team.division_id) === index)
                    .map((team) => ({ value: team.division_id, label: team.division_name }))}
                  className="mt-4"
                />
              )}
              <div className="mt-4 rounded-[5px] border border-white/10 p-3 text-sm text-slate-400">
                La lista se aplicará a todos los partidos de la Fecha {selectedFixture?.dateNumber || ''}.
              </div>
              {!managedTeamId && (
                <div className="mt-5 space-y-2">
                  {visibleTeams.map((team) => {
                    const callup = callups.find(
                      (item) =>
                        item.fixture_id === selectedFixture?.fixtureId &&
                        item.team_id === team.id &&
                        item.division_id === team.division_id,
                    )
                    const status = displayStatus(callup)

                    return (
                      <button
                        type="button"
                        key={`${team.id}-${team.division_id}`}
                        onClick={() => {
                          setSelectedTeamId(team.id)
                          setSelectedDivisionId(team.division_id)
                        }}
                        className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-[5px] border p-3 text-left ${
                          selectedTeam?.id === team.id && selectedTeam?.division_id === team.division_id
                            ? 'border-[#b4ff45] bg-[#b4ff45]/10'
                            : 'border-[#29485d]'
                        }`}
                      >
                        <span className="min-w-0">
                          <span className="block truncate font-bold">{team.name}</span>
                          <span className="mt-1 block text-xs text-slate-500">{team.division_name}</span>
                        </span>
                        <span
                          className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-bold uppercase ${
                            status === 'Bloqueada'
                              ? 'bg-red-400/10 text-red-200'
                              : 'bg-[#b4ff45]/10 text-[#dfffba]'
                          }`}
                        >
                          {status}
                        </span>
                      </button>
                    )
                  })}
                </div>
              )}
              {!visibleTeams.length && (
                <p className="mt-5 text-sm text-slate-500">No tienes equipos gestionables en esta fecha.</p>
              )}
            </div>
            <div className="mt-6 border-t border-white/10 pt-6"><CallupEditorWithPickerV2
              selectedTeam={selectedTeam}
              selectedFixture={selectedFixture}
              eligiblePlayers={eligiblePlayers}
              selectedPlayerIds={selectedPlayerIds}
              setSelectedPlayerIds={setSelectedPlayerIds}
               playerShirtNumbers={playerShirtNumbers}
               setPlayerShirtNumbers={setPlayerShirtNumbers}
              inactivePlayerId={inactivePlayerId}
              setInactivePlayerId={setInactivePlayerId}
              selectedCallup={selectedCallup}
              deadline={fixtureDeadline}
              rule={rule}
              canEditSelection={canEditSelection}
              canMarkInactive={canMarkInactive}
              isOwner={canManageTournament}
              saving={saving}
              onSaveDraft={() => void saveCallup(false)}
              allowSubmit={canSubmit}
              onBeginEdit={() => setEditingList(true)}
              onSubmit={() => void saveCallup(true)}
              onMarkInactive={() => void markInactive()}
              onReopen={() => void reopenCallup()}
              onPrint={printCurrentList}
            /></div>
          </div>
        </>
      )}
      {pendingSelection && hasUnsavedChanges && (
        <UnsavedChangesDialog
          onCancel={() => void handlePendingAction('cancel')}
          onDownload={() => void handlePendingAction('download')}
          onSave={() => void handlePendingAction('save')}
        />
      )}
    </section>
  )
}
