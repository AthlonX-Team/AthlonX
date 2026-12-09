import { ChevronDown, Search, UserPlus, Users } from 'lucide-react'
import { FormEvent, useEffect, useRef, useState } from 'react'
import { StyledSelect } from '../../styled-select'
import { PlayerRoleIcon } from '../../player-role-icon'
import { Props, TeamSummary, TournamentTeam } from '../types'
import { getPositionOptions, normalize } from '../utils'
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
    onClaimGuestPlayer,
    onNumberRequest,
  })
  const r0 = createQuicktournamentteamssectionPart1({ ...estado })
  const todo = { ...estado, ...r0 }

  useQuicktournamentteamssectionSync(todo)
  return (
    <div className="ax-v2 space-y-5">
      <QuicktournamentteamssectionBlock1 vm={todo} tournamentId={tournamentId} />
      <QuicktournamentteamssectionBlock2 vm={todo} />
    </div>
  )
}
