import { supabase } from '../../../../../lib/supabase'
import type { useTournamentcallupspanelState } from '../../_hooks/use-tournament-callups-panel-state'
import type { createTournamentcallupspanelPart1 } from './part-1'
import type { createTournamentcallupspanelPart2 } from './part-2'

export function createTournamentcallupspanelPart3(
  ctx: ReturnType<typeof useTournamentcallupspanelState> & ReturnType<typeof createTournamentcallupspanelPart1> & ReturnType<typeof createTournamentcallupspanelPart2>
) {
  const {
    tournamentId,
    rule,
    selectedPlayerIds,
    playerShirtNumbers,
    inactivePlayerId,
    setSaving,
    setMessage,
    error,
    setError,
    setFixtureDeadlines,
    deadlineDraft,
    setDeadlineSaving,
    setEditingList,
    pendingSelection,
    setPendingSelection,
    canManageTournament,
    canManageDeadline,
    selectedFixture,
    selectedTeam,
    selectedCallup,
    loadCallups,
    applyPendingSelection,
    downloadCurrentList,
  } = ctx

  async function saveCallup(submit: boolean) {
    if (!supabase || !selectedTeam || !selectedFixture) return false
    if (selectedPlayerIds.length > rule.max_players) {
      setError(`Selecciona como máximo ${rule.max_players} jugadores.`)
      return false
    }
    if (submit && selectedPlayerIds.length < 5) {
      setError('Debes seleccionar al menos 5 jugadores para enviar la convocatoria.')
      return false
    }
    if (submit && !window.confirm(`¿Enviar la lista de ${selectedTeam.name} para la Fecha ${selectedFixture.dateNumber}? Después del cierre ya no podrás editarla.`)) return false
    setSaving(true)
    setError('')
    const { error: saveError } = await supabase.rpc('save_tournament_fixture_callup', {
      p_tournament_id: tournamentId,
      p_fixture_id: selectedFixture.fixtureId,
      p_team_id: selectedTeam.id,
      p_division_id: selectedTeam.division_id,
      p_player_ids: selectedPlayerIds,
      p_submit: submit,
      p_player_shirt_numbers: playerShirtNumbers,
    })
    if (saveError) {
      const oldRpc = saveError.code === 'PGRST202' || /could not find the function|function public\.save_tournament_fixture_callup/i.test(saveError.message)
      const oldMinimumRule = /exactamente .* jugadores/i.test(saveError.message)
      const divisionMismatch = /Todos los jugadores deben pertenecer/i.test(saveError.message)
      setError(
        oldRpc || oldMinimumRule
          ? 'Supabase todavía usa la versión anterior de convocatorias. Ejecuta tournament-callup-minimum-and-shirt-number-migration.sql y vuelve a intentarlo.'
          : divisionMismatch
            ? 'La RPC de Supabase todavía valida la división con el identificador antiguo. Ejecuta nuevamente tournament-callup-minimum-and-shirt-number-migration.sql.'
            : saveError.message
      )
    } else {
      setMessage(submit ? 'Lista de la fecha enviada correctamente.' : 'Cambios guardados correctamente.')
      setEditingList(false)
      await loadCallups()
    }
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
    else {
      setMessage('Jugador 13 marcado como no participante.')
      await loadCallups()
    }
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
    else {
      setMessage('Convocatoria reabierta. El motivo quedó registrado.')
      await loadCallups()
    }
    setSaving(false)
  }

  return {
    saveCallup,
    handlePendingAction,
    saveDeadline,
    markInactive,
    reopenCallup,
  }
}
