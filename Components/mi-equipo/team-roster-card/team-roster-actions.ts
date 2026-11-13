import { supabase } from '../../../lib/supabase'
import { RosterPlayer, TeamDivision } from '../use-team-roster/types'
import { announceTeamChange } from '../use-team-roster/utils/utils'
import type { RowPanel } from './team-roster-card'

// Acciones de la plantilla: mover un jugador de división o quitarlo del equipo.
// Cada acción marca el jugador como ocupado, guarda el resultado en el aviso y recarga la lista.
export function createTeamRosterActions({
  teamId,
  divisions,
  reload,
  setBusyKey,
  setRowPanel,
  setMessage,
}: {
  teamId: string
  divisions: TeamDivision[]
  reload: () => Promise<void>
  setBusyKey: (key: string) => void
  setRowPanel: (panel: RowPanel) => void
  setMessage: (text: string) => void
}) {
  async function move(player: RosterPlayer, divisionId: string) {
    if (!supabase || !player.playerId) return
    setBusyKey(player.key)
    const { error: rpcError } = await supabase.rpc('set_team_player_division', {
      p_team_id: teamId,
      p_player_id: player.playerId,
      p_division_id: divisionId,
    })
    setBusyKey('')
    if (rpcError) {
      setMessage(rpcError.message)
      return
    }
    setRowPanel(null)
    setMessage(`${player.fullName} ahora está en ${divisions.find((division) => division.id === divisionId)?.name}.`)
    await reload()
    announceTeamChange()
  }

  async function remove(player: RosterPlayer) {
    if (!supabase) return
    setBusyKey(player.key)
    const { error: rpcError } =
      player.source === 'roster' && player.playerId
        ? await supabase.rpc('remove_team_player_from_division', { p_team_id: teamId, p_player_id: player.playerId })
        : await supabase.rpc('remove_team_member_role_from_division', {
            p_team_id: teamId,
            p_user_id: player.userId,
            p_role: 'atleta',
            p_division_id: player.divisionId,
          })
    setBusyKey('')
    if (rpcError) {
      setMessage(rpcError.message)
      return
    }
    setRowPanel(null)
    setMessage(`${player.fullName} ya no forma parte de la plantilla.`)
    await reload()
    announceTeamChange()
  }

  return { move, remove }
}
