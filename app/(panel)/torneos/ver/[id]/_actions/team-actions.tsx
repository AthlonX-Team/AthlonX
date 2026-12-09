import type { QuickPlayerValues, QuickTeamValues } from '../../../../../../Components/quick-tournament-teams-section/types'
import { supabase } from '../../../../../../lib/supabase'
import { normalizeDivisionName } from '../_lib/tournament-utils'
import { PendingOperation, TournamentTeam } from '../_lib/types'
import type { useTournamentData } from '../_hooks/use-tournament-data'
import type { createTournamentBase } from './tournament-base'
import type { createSettingsActions } from './settings-actions'
import type { createFixtureQueueActions } from './fixture-queue-actions'
import type { createGenerateFixtureActions } from './generate-fixture-actions'
import type { createOperationActions } from './operation-actions'

const rosterSchemaPending = 'El guardado de la plantilla requiere una actualización del servidor. Tus cambios siguen en el formulario.'

export function createTeamActions(
  ctx: ReturnType<typeof useTournamentData> &
    ReturnType<typeof createTournamentBase> &
    ReturnType<typeof createSettingsActions> &
    ReturnType<typeof createFixtureQueueActions> &
    ReturnType<typeof createGenerateFixtureActions> &
    ReturnType<typeof createOperationActions>
) {
  const {
    applyOperation,
    availablePlayers,
    availableTeams,
    canManage,
    currentUserId,
    data,
    error,
    loadTournament,
    maxTeamsLimit,
    officialPlayerId,
    pendingOperations,
    queueOperation,
    setMessage,
    teams,
    tournament,
    tournamentInvitations,
    uniqueTeams,
  } = ctx

  function requestAddTeam(teamId: string, divisionId: string) {
    requestInviteTeam(teamId, divisionId)
  }

  function requestInviteTeam(teamId: string, divisionId: string) {
    const team = availableTeams.find((item) => item.id === teamId)
    const division = data.divisions.find((item) => item.id === divisionId)
    if (tournament.status !== 'published') return setMessage('El torneo debe estar publicado para enviar invitaciones.')
    if (!team || !division) return setMessage('Selecciona un equipo y una división válidos.')
    const pendingTeamAdds = pendingOperations.filter((operation) => operation.kind === 'invite-team' || operation.kind === 'add-quick-team').length
    if (maxTeamsLimit && uniqueTeams.length + pendingTeamAdds >= maxTeamsLimit) {
      return setMessage(`El torneo ya alcanzó el máximo de ${maxTeamsLimit} equipos.`)
    }
    if (teams.some((item) => item.id === teamId && item.division_id === divisionId)) return setMessage('Este equipo ya forma parte de esta división.')
    if (tournamentInvitations.some((invitation) => invitation.team_id === teamId && invitation.division_id === divisionId && invitation.status === 'pending'))
      return setMessage('Este equipo ya tiene una invitación pendiente para esta división.')
    if (team.divisionNames?.length && !team.divisionNames.some((name) => normalizeDivisionName(name) === normalizeDivisionName(division.name))) {
      return setMessage(`La división ${division.name} no corresponde al equipo ${team.name}.`)
    }
    queueOperation({
      title: 'Enviar invitación a equipo',
      kind: 'invite-team',
      payload: { teamId, divisionId },
      changes: [{ label: 'Equipo invitado', before: 'Sin invitación', after: `${team.name} · ${division.name}`, beforeValue: null, afterValue: teamId }],
    })
  }

  function requestRemoveTeam(team: TournamentTeam) {
    queueOperation({
      title: 'Retirar equipo del torneo',
      kind: 'remove-team',
      payload: { teamId: team.id, divisionId: team.division_id },
      changes: [{ label: 'Equipo', before: `${team.name} · ${team.division_name}`, after: 'Retirado del torneo', beforeValue: team.id, afterValue: null }],
    })
  }

  function requestAddQuickTeam(values: QuickTeamValues & { divisionId: string }) {
    const division = data.divisions.find((item) => item.id === values.divisionId)
    if (!tournament.is_quick) return setMessage('Los equipos temporales solo están disponibles en torneos rápidos.')
    if (!division || !values.name.trim()) return setMessage('Completa el nombre y la división del equipo.')
    const normalizedName = normalizeDivisionName(values.name)
    const alreadyExists = uniqueTeams.some((team) => !team.is_official && normalizeDivisionName(team.name) === normalizedName && team.division_id === values.divisionId)
    const alreadyPending = pendingOperations.some(
      (operation) => operation.kind === 'add-quick-team' && normalizeDivisionName(operation.payload.name) === normalizedName && operation.payload.divisionId === values.divisionId
    )
    if (alreadyExists || alreadyPending) {
      return setMessage('Ya existe un equipo temporal con ese nombre en esta división.')
    }
    const pendingTeamAdds = pendingOperations.filter((operation) => operation.kind === 'invite-team' || operation.kind === 'add-quick-team').length
    if (maxTeamsLimit && uniqueTeams.length + pendingTeamAdds >= maxTeamsLimit) {
      return setMessage(`El torneo ya alcanzó el máximo de ${maxTeamsLimit} equipos.`)
    }
    queueOperation({
      title: 'Agregar equipo temporal',
      kind: 'add-quick-team',
      payload: { name: values.name.trim(), logoUrl: values.logoUrl.trim(), phone: values.phone.trim(), divisionId: values.divisionId },
      changes: [{ label: `Equipo temporal: ${values.name.trim()}`, before: 'No registrado', after: `${values.name.trim()} · ${division.name}`, beforeValue: null, afterValue: values.name.trim() }],
    })
  }

  async function requestAddQuickPlayer(teamId: string, values: QuickPlayerValues) {
    if (!tournament.is_quick) return setMessage('Los jugadores temporales solo están disponibles en torneos rápidos.')
    if (!values.name.trim()) return setMessage('Escribe el nombre del jugador.')
    const team = teams.find((item) => item.id === teamId)
    if (!team) return setMessage('No se pudo identificar el equipo.')
    const operation: PendingOperation = {
      id: crypto.randomUUID(),
      title: 'Agregar jugador temporal',
      kind: 'add-quick-player',
      payload: { teamId, name: values.name.trim(), shirtNumber: values.shirtNumber.trim(), position: values.position.trim() },
      changes: [{ label: 'Jugador temporal', before: 'No registrado', after: `${values.name.trim()} · ${team.name}`, beforeValue: null, afterValue: values.name.trim() }],
    }
    const error = await applyOperation(operation, currentUserId)
    if (error) return setMessage(error)
    await loadTournament({ preserveEditMode: true })
  }

  async function requestAddExistingPlayer(teamId: string, playerId: string) {
    const player = availablePlayers.find((item) => item.id === playerId)
    const team = teams.find((item) => item.id === teamId)
    if (!player || !team) return setMessage('Selecciona un jugador y un equipo válidos.')
    const operation: PendingOperation = {
      id: crypto.randomUUID(),
      title: 'Agregar jugador registrado',
      kind: 'add-existing-player',
      payload: { teamId, playerId },
      changes: [{ label: 'Jugador registrado', before: 'No inscrito', after: `${player.full_name} · ${team.name}`, beforeValue: null, afterValue: playerId }],
    }
    const error = await applyOperation(operation, currentUserId)
    if (error) return setMessage(error)
    await loadTournament({ preserveEditMode: true })
  }

  async function editQuickTeam(teamId: string, values: QuickTeamValues) {
    if (!supabase || !canManage || !tournament.is_quick) return 'No puedes editar los equipos de este torneo.'
    const { error } = await supabase.rpc('update_quick_tournament_team', {
      p_tournament_id: tournament.id,
      p_team_id: teamId,
      p_name: values.name,
      p_logo_url: values.logoUrl || null,
      p_phone: values.phone || null,
    })
    if (error) return error.code === 'PGRST202' ? rosterSchemaPending : error.message
    await loadTournament({ preserveEditMode: true })
    return null
  }

  async function editQuickPlayer(teamId: string, playerId: string, values: QuickPlayerValues) {
    if (!supabase || !canManage || !tournament.is_quick) return 'No puedes editar los jugadores de este torneo.'
    const { error } = await supabase.rpc('update_quick_tournament_player', {
      p_tournament_id: tournament.id,
      p_team_id: teamId,
      p_player_id: playerId,
      p_name: values.name,
      p_shirt_number: values.shirtNumber.trim() ? Number(values.shirtNumber) : null,
      p_position: values.position || null,
    })
    if (error) return error.code === 'PGRST202' ? rosterSchemaPending : error.message
    await loadTournament({ preserveEditMode: true })
    return null
  }

  function requestClaimGuestPlayer(guestPlayerId: string, guestPlayerName: string) {
    if (!officialPlayerId) return setMessage('Tu cuenta todavía no tiene un perfil oficial de jugador para reclamar este registro.')
    queueOperation({
      title: 'Reclamar perfil temporal',
      kind: 'claim-guest-player',
      payload: { guestPlayerId, officialPlayerId },
      changes: [{ label: 'Perfil', before: guestPlayerName, after: 'Vinculado a tu perfil oficial', beforeValue: guestPlayerId, afterValue: officialPlayerId }],
    })
  }

  return {
    requestAddTeam,
    requestInviteTeam,
    requestRemoveTeam,
    requestAddQuickTeam,
    requestAddQuickPlayer,
    requestAddExistingPlayer,
    editQuickTeam,
    editQuickPlayer,
    requestClaimGuestPlayer,
  }
}
