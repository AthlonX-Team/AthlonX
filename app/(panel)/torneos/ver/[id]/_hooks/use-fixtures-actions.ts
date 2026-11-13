'use client'

import { validateGeneration } from '../_lib/fixture-generate'
import { buildDateSave } from '../_lib/fixture-save'

// Acciones de la sección de fixtures, sobre el estado de useFixturesState.
export function useFixturesActions(s: ReturnType<typeof import('./use-fixtures-state').useFixturesState>) {
  const {
    setPrintTarget,
    tournament,
    teams,
    mode,
    selectedTeamIds,
    manualPairings,
    setManualPairings,
    manualDivisionId,
    localTeamId,
    setLocalTeamId,
    visitorTeamId,
    setVisitorTeamId,
    setEditingDate,
    draftTimes,
    draftPairs,
    draftNewMatches,
    setDraftNewMatches,
    deletedMatchIds,
    setDeletedMatchIds,
    divisionRows,
    automaticConfigs,
    fixtureGroups,
    setSelectedTeamIds,
    setEditError,
    resetDrafts,
    onGenerate,
    onSaveChanges,
  } = s

  function toggleTeam(teamId: string) {
    setSelectedTeamIds((current) => (current.includes(teamId) ? current.filter((id) => id !== teamId) : [...current, teamId]))
  }
  function addManualPairing() {
    if (!manualDivisionId || !localTeamId || !visitorTeamId || localTeamId === visitorTeamId) return
    setManualPairings((current) => [...current, { divisionId: manualDivisionId, localTeamId, visitorTeamId }])
    setLocalTeamId('')
    setVisitorTeamId('')
  }
  function generateFixture() {
    setEditError('')
    const problem = validateGeneration({ mode, automaticConfigs, divisionRows, teams, selectedTeamIds })
    if (problem) return setEditError(problem)
    onGenerate(selectedTeamIds, mode, manualPairings, automaticConfigs)
  }
  function startEditing(date: number) {
    setEditError('')
    setEditingDate(date)
  }
  function cancelEditing() {
    setEditError('')
    resetDrafts()
  }
  function addNewMatch(date: number) {
    const divisionId = divisionRows[0]?.id || ''
    if (!divisionId) return
    setDraftNewMatches((current) => ({ ...current, [String(date)]: [...(current[String(date)] || []), { divisionId, localTeamId: '', visitorTeamId: '', scheduledTime: '' }] }))
  }
  function saveDate(date: number) {
    setEditError('')
    const result = buildDateSave({
      date,
      fixture: fixtureGroups.find((item) => item.date === date),
      newMatches: draftNewMatches[String(date)] || [],
      deletedMatchIds,
      draftPairs,
      draftTimes,
      startDate: tournament.start_date,
    })
    if ('error' in result) return setEditError(result.error)
    onSaveChanges(result.dateChanges, result.timeChanges, result.matchChanges, result.addedMatches, result.deletedForDate)
    setEditingDate(null)
    setDraftNewMatches((current) => ({ ...current, [String(date)]: [] }))
    setDeletedMatchIds([])
  }
  function printFixture(target: number | 'all') {
    setPrintTarget(target)
    window.setTimeout(() => window.print(), 0)
  }

  return {
    toggleTeam,
    addManualPairing,
    generateFixture,
    startEditing,
    cancelEditing,
    addNewMatch,
    saveDate,
    printFixture,
  }
}
