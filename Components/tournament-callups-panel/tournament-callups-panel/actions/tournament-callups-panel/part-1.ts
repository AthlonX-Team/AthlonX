import { supabase } from '../../../../../lib/supabase'
import { Callup, CallupPlayer, CallupRule, PendingSelection } from '../../../types'
import { defaultRule, normalizeDivisionName, sameIds } from '../../../utils'
import type { useTournamentcallupspanelState } from '../../_hooks/use-tournament-callups-panel-state'

export function createTournamentcallupspanelPart1(ctx: ReturnType<typeof useTournamentcallupspanelState>) {
  const {
    tournamentId,
    rosters,
    managedTeamId,
    rule,
    setRule,
    callups,
    setCallups,
    callupPlayers,
    setCallupPlayers,
    setTournamentName,
    manageableTeamIds,
    setManageableTeamIds,
    staffTeamIds,
    setStaffTeamIds,
    setIsTournamentCreator,
    selectedDateNumber,
    setSelectedDateNumber,
    selectedTeamId,
    selectedDivisionId,
    setSelectedDivisionId,
    selectedPlayerIds,
    playerShirtNumbers,
    setLoading,
    error,
    setError,
    fixtureDeadlines,
    setFixtureDeadlines,
    editingList,
    setEditingList,
    setPendingSelection,
    canManageTournament,
    selectedFixture,
    dateTeams,
    calculatedDeadline,
  } = ctx

  const visibleTeams = (canManageTournament ? dateTeams : dateTeams.filter((team) => manageableTeamIds.includes(team.id))).filter((team) => !managedTeamId || team.id === managedTeamId)
  const selectedTeam = visibleTeams.find((team) => team.id === selectedTeamId && (!selectedDivisionId || team.division_id === selectedDivisionId)) || visibleTeams[0] || null
  const selectedCallup = callups.find((callup) => callup.fixture_id === selectedFixture?.fixtureId && callup.team_id === selectedTeam?.id && callup.division_id === selectedTeam?.division_id)
  const fixtureDeadline =
    (selectedFixture ? fixtureDeadlines[selectedFixture.fixtureId] : null) ||
    callups
      .filter(
        (callup) => callup.fixture_id === selectedFixture?.fixtureId && (!selectedTeam || callup.team_id === selectedTeam.id) && (!selectedTeam || callup.division_id === selectedTeam.division_id)
      )
      .map((callup) => callup.deadline_at)
      .sort()[0] ||
    calculatedDeadline
  const eligiblePlayers = selectedTeam
    ? rosters.filter(
        (player) =>
          player.team_id === selectedTeam.id && (player.division_id === selectedTeam.division_id || normalizeDivisionName(player.division_name) === normalizeDivisionName(selectedTeam.division_name))
      )
    : []
  const isBeforeDeadline = !fixtureDeadline || new Date(fixtureDeadline).getTime() > Date.now() || selectedCallup?.status === 'reopened'
  const canManagePlayers = Boolean(selectedTeam && (canManageTournament || manageableTeamIds.includes(selectedTeam.id)) && isBeforeDeadline)
  const canEditSelection = Boolean(canManagePlayers && (!selectedCallup || selectedCallup.status !== 'submitted' || editingList))
  const canSubmit = Boolean(canEditSelection && (!selectedCallup || selectedCallup.status !== 'submitted'))
  const savedPlayerIds = callupPlayers.filter((player) => player.callup_id === selectedCallup?.id && player.state !== 'no_participante').map((player) => player.player_id)
  const savedPlayerShirtNumbers = Object.fromEntries(
    callupPlayers
      .filter((player) => player.callup_id === selectedCallup?.id && player.state !== 'no_participante' && player.shirt_number !== null)
      .map((player) => [player.player_id, String(player.shirt_number)])
  )
  const hasUnsavedShirtNumbers = selectedPlayerIds.some((playerId) => (playerShirtNumbers[playerId] || '') !== (savedPlayerShirtNumbers[playerId] || ''))
  const hasUnsavedChanges = Boolean(canManagePlayers && (!sameIds(selectedPlayerIds, savedPlayerIds) || hasUnsavedShirtNumbers))
  const canMarkInactive = Boolean(
    selectedCallup &&
      selectedTeam &&
      (canManageTournament || staffTeamIds.includes(selectedTeam.id)) &&
      selectedPlayerIds.length === rule.max_players &&
      selectedCallup.status !== 'locked' &&
      fixtureDeadline &&
      (new Date(fixtureDeadline).getTime() <= Date.now() || selectedCallup.status === 'reopened')
  )
  async function loadCallups() {
    if (!supabase) return
    setLoading(true)
    setIsTournamentCreator(false)
    const { data: userData } = await supabase.auth.getUser()
    if (!userData.user) {
      setError('Debes iniciar sesión para consultar convocatorias.')
      setLoading(false)
      return
    }
    const [ruleResult, callupResult, membershipResult, fixtureResult, tournamentResult] = await Promise.all([
      supabase.from('tournament_callup_rules').select('tournament_id, max_players, active_players, inactive_players, lock_hours_before').eq('tournament_id', tournamentId).maybeSingle(),
      supabase
        .from('tournament_fixture_callups')
        .select('id, tournament_id, fixture_id, team_id, division_id, status, deadline_at, submitted_at, non_participant_player_id, reopen_reason')
        .eq('tournament_id', tournamentId),
      supabase.from('team_user_memberships').select('team_id, role').eq('user_id', userData.user.id).eq('status', 'active').in('role', ['owner', 'directivo', 'entrenador', 'staff']),
      supabase.from('fixtures').select('id, callup_deadline_at').eq('tournament_id', tournamentId),
      supabase.from('tournaments').select('created_by, name').eq('id', tournamentId).maybeSingle(),
    ])
    const callupIds = (callupResult.data ?? []).map((callup) => callup.id)
    const playerResult = callupIds.length
      ? await supabase.from('tournament_fixture_callup_players').select('callup_id, player_id, state, shirt_number').in('callup_id', callupIds)
      : { data: [], error: null }
    if (ruleResult.error || callupResult.error || playerResult.error || fixtureResult.error) {
      setError(ruleResult.error?.message || callupResult.error?.message || playerResult.error?.message || fixtureResult.error?.message || 'No se pudieron cargar las convocatorias.')
      setLoading(false)
      return
    }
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

  return {
    visibleTeams,
    selectedTeam,
    selectedCallup,
    fixtureDeadline,
    eligiblePlayers,
    isBeforeDeadline,
    canManagePlayers,
    canEditSelection,
    canSubmit,
    savedPlayerIds,
    savedPlayerShirtNumbers,
    hasUnsavedShirtNumbers,
    hasUnsavedChanges,
    canMarkInactive,
    loadCallups,
    applyPendingSelection,
    requestSelectionChange,
    downloadCurrentList,
  }
}
