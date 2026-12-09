import type { Props } from '../types'
import { createQuicktournamentteamssectionPart1 } from './actions/quick-tournament-teams-section/part-1'
import { useQuicktournamentteamssectionState } from './_hooks/use-quick-tournament-teams-section-state'
import { useQuicktournamentteamssectionSync } from './_hooks/use-quick-tournament-teams-section-sync'
import { QuicktournamentteamssectionBlock1 } from './sections/quick-tournament-teams-section/block-1'
import { QuicktournamentteamssectionBlock2 } from './sections/quick-tournament-teams-section/block-2'

export function QuickTournamentTeamsSection({
  tournamentId,
  teams,
  rosters,
  divisions,
  availableTeams,
  availablePlayers,
  pendingInvitations = [],
  modality,
  modalityRule,
  maxTeams,
  maxRoster,
  officialPlayerId,
  canManage,
  editMode,
  currentUserId,
  onAddTeam,
  onAddQuickTeam,
  onRemoveTeam,
  onAddQuickPlayer,
  onAddExistingPlayer,
  onEditTeam,
  onEditPlayer,
  onClaimGuestPlayer,
  onNumberRequest,
}: Props) {
  const estado = useQuicktournamentteamssectionState({
    tournamentId,
    teams,
    rosters,
    divisions,
    availableTeams,
    availablePlayers,
    pendingInvitations,
    modality,
    modalityRule,
    maxTeams,
    maxRoster,
    officialPlayerId,
    canManage,
    editMode,
    currentUserId,
    onAddTeam,
    onAddQuickTeam,
    onRemoveTeam,
    onAddQuickPlayer,
    onAddExistingPlayer,
    onEditTeam,
    onEditPlayer,
    onClaimGuestPlayer,
    onNumberRequest,
  })
  const r0 = createQuicktournamentteamssectionPart1({ ...estado })
  const todo = { ...estado, ...r0 }

  useQuicktournamentteamssectionSync(todo)
  return (
    <div className="ax-v2 space-y-5">
      <QuicktournamentteamssectionBlock1 vm={todo} tournamentId={tournamentId} />
      <QuicktournamentteamssectionBlock2 vm={todo} tournamentId={tournamentId} />
    </div>
  )
}
