'use client'

import { supabase } from '../../../../../lib/supabase'
import { DivisionMember } from '../../../types'
import type { useTeamdivisionsettingsState } from '../hooks/use-team-division-settings-state'
import type { createTeamdivisionsettingsPart1 } from './part-1'

export function createTeamdivisionsettingsPart2(ctx: ReturnType<typeof useTeamdivisionsettingsState> & ReturnType<typeof createTeamdivisionsettingsPart1>) {
  const { teamId, players, members, setShowPlayerForm, setShowStaffForm, setActionKey, setMessage, loadData, selectedDivision } = ctx

  function toggleInviteForm(kind: 'player' | 'staff') {
    if (selectedDivision?.id.startsWith('new-')) {
      setMessage('Guarda la división primero. Después podrás buscar y enviar invitaciones.')
      return
    }
    setMessage('')
    if (kind === 'player') setShowPlayerForm((current) => !current)
    else setShowStaffForm((current) => !current)
  }
  async function removeLegacyPlayer(playerId: string) {
    if (!supabase || !teamId) return
    if (!window.confirm('¿Seguro que deseas quitar este jugador de la plantilla?')) return
    setActionKey(`player-${playerId}`)
    const { error } = await supabase.rpc('remove_team_athlete', { p_team_id: teamId, p_player_id: playerId })
    setActionKey('')
    if (error) return setMessage(error.message)
    await loadData()
    window.dispatchEvent(new CustomEvent('athlonx-team-members-change'))
  }
  async function removeMember(member: DivisionMember) {
    if (!supabase || !teamId) return
    if (!window.confirm(`¿Seguro que deseas quitar a "${member.full_name}" de este rol?`)) return
    setActionKey(`member-${member.user_id}-${member.role}-${member.division_id || 'global'}`)
    // Un jugador se quita completo (plantilla y membresía); los demás roles, solo ese rol de esa división.
    const { error } =
      member.role === 'atleta'
        ? await supabase.rpc('remove_team_athlete', { p_team_id: teamId, p_user_id: member.user_id })
        : await supabase.rpc('remove_team_member_role_from_division', { p_team_id: teamId, p_user_id: member.user_id, p_role: member.role, p_division_id: member.division_id })
    setActionKey('')
    if (error) return setMessage(error.message)
    await loadData()
    window.dispatchEvent(new CustomEvent('athlonx-team-members-change'))
  }
  function editStaff(member: DivisionMember) {
    window.dispatchEvent(new CustomEvent('athlonx-team-members-edit', { detail: { teamId, userId: member.user_id } }))
    setMessage(`Puedes editar el rol de ${member.full_name} en la sección Miembros del equipo.`)
  }
  function divisionPlayers(divisionId: string) {
    const legacyPlayers = players.filter((row) => row.division_id === divisionId)
    const legacyUserIds = new Set(legacyPlayers.map((row) => row.player.user_id).filter((userId): userId is string => Boolean(userId)))
    return {
      legacyPlayers,
      invitedPlayers: members.filter((member) => member.role === 'atleta' && member.division_id === divisionId && !legacyUserIds.has(member.user_id)),
      staff: members.filter((member) => (member.role === 'entrenador' || member.role === 'staff') && (member.division_id === divisionId || member.division_id === null)),
    }
  }

  return {
    toggleInviteForm,
    removeLegacyPlayer,
    removeMember,
    editStaff,
    divisionPlayers,
  }
}
