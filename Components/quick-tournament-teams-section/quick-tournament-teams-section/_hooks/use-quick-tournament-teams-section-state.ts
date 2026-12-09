'use client'

import { useRef, useState } from 'react'
import { Props, TournamentTeam } from '../../types'
import { getPositionOptions } from '../../utils'
import type { createQuicktournamentteamssectionPart1 } from '../actions/quick-tournament-teams-section/part-1'

// Estado y valores derivados de quick-tournament-teams-section.
export function useQuicktournamentteamssectionState({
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
  const [expanded, setExpanded] = useState<string[]>([])
  const [showAddExisting, setShowAddExisting] = useState(false)
  const [showAddNew, setShowAddNew] = useState(false)
  const [showRemove, setShowRemove] = useState(false)
  const [teamQuery, setTeamQuery] = useState('')
  const [selectedTeamIds, setSelectedTeamIds] = useState<string[]>([])
  const [selectedDivisionIds, setSelectedDivisionIds] = useState<Record<string, string>>({})
  const [divisionId, setDivisionId] = useState(divisions[0]?.id || '')
  const [teamName, setTeamName] = useState('')
  const [teamLogo, setTeamLogo] = useState('')
  const [teamPhone, setTeamPhone] = useState('')
  const [playerTeamId, setPlayerTeamId] = useState('')
  const [playerMode, setPlayerMode] = useState<'new' | 'existing'>('new')
  const [playerQuery, setPlayerQuery] = useState('')
  const [playerId, setPlayerId] = useState('')
  const [playerName, setPlayerName] = useState('')
  const [playerNumber, setPlayerNumber] = useState('')
  const [playerPosition, setPlayerPosition] = useState('')
  const [pendingPlayerAction, setPendingPlayerAction] = useState<'new' | 'existing' | null>(null)
  const previousTeamIds = useRef<string[] | null>(null)
  const groupedTeams = teams.reduce<Array<TournamentTeam & { divisions: string[] }>>((groups, team) => {
    const current = groups.find((item) => item.id === team.id)

    if (current) {
      current.divisions = Array.from(new Set([...current.divisions, team.division_name]))
    } else {
      groups.push({ ...team, divisions: [team.division_name] })
    }

    return groups
  }, [])
  const filteredTeams = availableTeams.filter(
    (team) => !selectedTeamIds.includes(team.id) && `${team.name} ${team.handle || ''} ${team.athlonx_code || ''}`.toLowerCase().includes(teamQuery.toLowerCase())
  )
  const filteredPlayers = availablePlayers.filter((player) => player.full_name.toLowerCase().includes(playerQuery.toLowerCase()))
  const positionOptions = getPositionOptions(modality)
  const inferredRule =
    modalityRule ||
    (() => {
      const code = modality?.code || ''
      const sizes: Record<string, number> = {
        'futbol-5': 12,
        'futbol-sala': 12,
        'futbol-7': 16,
        'futbol-8': 18,
        'futbol-11': 23,
      }
      return sizes[code] ? { max_roster_size: sizes[code], players_on_field: 0 } : null
    })()
  const maxRosterSize = maxRoster || inferredRule?.max_roster_size || null
  const hasTeamCapacity = !maxTeams || groupedTeams.length < maxTeams
  return {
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
    expanded,
    setExpanded,
    showAddExisting,
    setShowAddExisting,
    showAddNew,
    setShowAddNew,
    showRemove,
    setShowRemove,
    teamQuery,
    setTeamQuery,
    selectedTeamIds,
    setSelectedTeamIds,
    selectedDivisionIds,
    setSelectedDivisionIds,
    divisionId,
    setDivisionId,
    teamName,
    setTeamName,
    teamLogo,
    setTeamLogo,
    teamPhone,
    setTeamPhone,
    playerTeamId,
    setPlayerTeamId,
    playerMode,
    setPlayerMode,
    playerQuery,
    setPlayerQuery,
    playerId,
    setPlayerId,
    playerName,
    setPlayerName,
    playerNumber,
    setPlayerNumber,
    playerPosition,
    setPlayerPosition,
    pendingPlayerAction,
    setPendingPlayerAction,
    previousTeamIds,
    groupedTeams,
    filteredTeams,
    filteredPlayers,
    positionOptions,
    inferredRule,
    maxRosterSize,
    hasTeamCapacity,
  }
}

export type QuicktournamentteamssectionVm = ReturnType<typeof useQuicktournamentteamssectionState> & ReturnType<typeof createQuicktournamentteamssectionPart1>
