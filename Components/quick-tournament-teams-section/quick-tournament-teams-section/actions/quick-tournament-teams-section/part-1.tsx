import { FormEvent } from 'react'
import { TeamSummary } from '../../../types'
import { normalize } from '../../../utils'
import type { useQuicktournamentteamssectionState } from '../../_hooks/use-quick-tournament-teams-section-state'

export function createQuicktournamentteamssectionPart1(ctx: ReturnType<typeof useQuicktournamentteamssectionState>) {
  const {
    rosters,
    divisions,
    onAddTeam,
    onAddQuickTeam,
    onAddQuickPlayer,
    onAddExistingPlayer,
    setShowAddExisting,
    setShowAddNew,
    setTeamQuery,
    selectedTeamIds,
    setSelectedTeamIds,
    selectedDivisionIds,
    setSelectedDivisionIds,
    divisionId,
    teamName,
    setTeamName,
    teamLogo,
    setTeamLogo,
    teamPhone,
    setTeamPhone,
    playerTeamId,
    setPlayerTeamId,
    setPlayerQuery,
    playerId,
    setPlayerId,
    playerName,
    setPlayerName,
    playerNumber,
    setPlayerNumber,
    playerPosition,
    setPlayerPosition,
    setPendingPlayerAction,
    maxRosterSize,
  } = ctx

  function getCompatibleDivisions(team: TeamSummary) {
    return team.divisionNames?.length ? divisions.filter((division) => team.divisionNames?.some((name) => normalize(name) === normalize(division.name))) : divisions
  }
  function resetTeamForm() {
    setShowAddExisting(false)
    setShowAddNew(false)
    setTeamQuery('')
    setSelectedTeamIds([])
    setSelectedDivisionIds({})
  }
  function resetPlayerForm() {
    setPendingPlayerAction(null)
    setPlayerTeamId('')
    setPlayerQuery('')
    setPlayerId('')
    setPlayerName('')
    setPlayerNumber('')
    setPlayerPosition('')
  }
  function submitExistingTeam(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    selectedTeamIds.forEach((teamId) => onAddTeam(teamId, selectedDivisionIds[teamId] || ''))
    resetTeamForm()
  }
  function submitNewTeam(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onAddQuickTeam({
      name: teamName,
      logoUrl: teamLogo,
      phone: teamPhone,
      divisionId,
    })
    resetTeamForm()
    setTeamName('')
    setTeamLogo('')
    setTeamPhone('')
  }
  function submitNewPlayer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (maxRosterSize && rosters.filter((player) => player.team_id === playerTeamId).length >= maxRosterSize) {
      return
    }
    setPendingPlayerAction('new')
  }
  function confirmNewPlayer() {
    onAddQuickPlayer(playerTeamId, {
      name: playerName,
      shirtNumber: playerNumber,
      position: playerPosition,
    })
    resetPlayerForm()
  }
  function submitExistingPlayer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (maxRosterSize && rosters.filter((player) => player.team_id === playerTeamId).length >= maxRosterSize) {
      return
    }
    setPendingPlayerAction('existing')
  }
  function confirmExistingPlayer() {
    onAddExistingPlayer(playerTeamId, playerId)
    resetPlayerForm()
  }

  return {
    getCompatibleDivisions,
    resetTeamForm,
    resetPlayerForm,
    submitExistingTeam,
    submitNewTeam,
    submitNewPlayer,
    confirmNewPlayer,
    submitExistingPlayer,
    confirmExistingPlayer,
  }
}
