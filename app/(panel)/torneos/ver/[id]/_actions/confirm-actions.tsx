import { supabase } from '../../../../../../lib/supabase'
import type { useTournamentData } from '../_hooks/use-tournament-data'
import type { createTournamentBase } from './tournament-base'
import type { createSettingsActions } from './settings-actions'
import type { createFixtureQueueActions } from './fixture-queue-actions'
import type { createGenerateFixtureActions } from './generate-fixture-actions'
import type { createOperationActions } from './operation-actions'
import type { createTeamActions } from './team-actions'

export function createConfirmActions(
  ctx: ReturnType<typeof useTournamentData> &
    ReturnType<typeof createTournamentBase> &
    ReturnType<typeof createSettingsActions> &
    ReturnType<typeof createFixtureQueueActions> &
    ReturnType<typeof createGenerateFixtureActions> &
    ReturnType<typeof createOperationActions> &
    ReturnType<typeof createTeamActions>
) {
  const {
    applyOperation,
    data,
    error,
    loadTournament,
    maxTeamsLimit,
    message,
    pendingOperations,
    savingOperations,
    setDirtySection,
    setMessage,
    setNumberRequest,
    setPendingOperations,
    setSavingOperations,
    setShowOperationSave,
    tournament,
    uniqueTeams,
  } = ctx

  async function confirmOperations(password: string) {
    if (savingOperations || !supabase || !pendingOperations.length || !tournament) return

    setSavingOperations(true)
    const operations = pendingOperations
    const pendingTeamAdds = operations.filter((operation) => operation.kind === 'invite-team' || operation.kind === 'add-quick-team').length
    try {
      if (maxTeamsLimit && uniqueTeams.length + pendingTeamAdds > maxTeamsLimit) {
        setMessage(`No se pueden guardar los cambios: el torneo permite máximo ${maxTeamsLimit} equipos.`)
        return
      }
      let remainingOperations = [...operations]
      const { data: userData } = await supabase.auth.getUser()
      if (!userData.user?.email) {
        setMessage('No se pudo identificar el correo de la cuenta.')
        return
      }
      const { error: reauthError } = await supabase.auth.signInWithPassword({ email: userData.user.email, password })
      if (reauthError) {
        setMessage('La contraseña no es correcta. No se guardaron cambios.')
        return
      }

      for (const operation of operations) {
        const operationError = await applyOperation(operation, userData.user.id)
        if (operationError) {
          setPendingOperations(remainingOperations)
          setMessage(`No se pudo guardar "${operation.title}": ${operationError}`)
          return
        }

        const { error: auditError } = await supabase.rpc('record_tournament_edit', {
          p_tournament_id: tournament.id,
          p_changes: Object.fromEntries(operation.changes.map((change, index) => [`${operation.kind}_${index}`, { before: change.before, after: change.after }])),
        })
        if (auditError) {
          setPendingOperations(remainingOperations.slice(1))
          setMessage(auditError.message)
          return
        }
        remainingOperations = remainingOperations.slice(1)
        setPendingOperations(remainingOperations)
      }

      setPendingOperations([])
      setShowOperationSave(false)
      setDirtySection(null)
      setMessage(`${operations.length} cambio${operations.length === 1 ? '' : 's'} guardado${operations.length === 1 ? '' : 's'} correctamente.`)
      await loadTournament({ preserveEditMode: operations.some((operation) => operation.kind === 'add-quick-team') })
    } finally {
      setSavingOperations(false)
    }
  }

  async function requestPlayerNumber(teamId: string, playerId: string, playerName: string, currentNumber: number | null, requestedNumber: number) {
    if (!supabase) return
    if (!Number.isInteger(requestedNumber) || requestedNumber < 0 || requestedNumber > 99) return setMessage('El número debe ser un entero entre 0 y 99.')
    const { error: requestError } = await supabase.rpc('create_player_number_change_request', {
      p_team_id: teamId,
      p_player_id: playerId,
      p_requested_number: requestedNumber,
      p_league_name: tournament.name,
      p_tournament_id: tournament.id,
    })
    if (requestError) return setMessage(requestError.message)
    setNumberRequest(null)
    setMessage(`Solicitud enviada para cambiar el número de ${playerName}.`)
  }

  return {
    confirmOperations,
    requestPlayerNumber,
  }
}
