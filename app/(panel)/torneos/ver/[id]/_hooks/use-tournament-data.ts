import { useEffect } from 'react'
import { isFootballBracketModality } from '../../../../../../lib/football-knockout'
import { useLiveRefresh } from '../../../../../../lib/live-refresh'
import { useTournamentState } from './use-tournament-state'
import { createLoadTournament } from '../_actions/load-tournament'

// Estado, carga y efectos del torneo: compone el estado, el cargador y los efectos.
export function useTournamentData() {
  const estado = useTournamentState()
  const {
    params,
    router,
    searchParams,
    data,
    setData,
    history,
    setHistory,
    rosters,
    setRosters,
    fixtureCallups,
    setFixtureCallups,
    fixtureCallupPlayers,
    setFixtureCallupPlayers,
    matchEvents,
    setMatchEvents,
    matchEventCorrections,
    setMatchEventCorrections,
    standingAdjustments,
    setStandingAdjustments,
    ownerId,
    setOwnerId,
    runsMatches,
    availableDisciplines,
    setAvailableDisciplines,
    availableModalities,
    setAvailableModalities,
    availablePlayers,
    setAvailablePlayers,
    modalityRule,
    setModalityRule,
    officialPlayerId,
    setOfficialPlayerId,
    section,
    setSection,
    editMode,
    setEditMode,
    currentUserId,
    setCurrentUserId,
    loading,
    setLoading,
    loadedRef,
    matchIdsRef,
    error,
    setError,
    message,
    setMessage,
    isFootball,
    setIsFootball,
    tiebreakers,
    setTiebreakers,
    pendingChanges,
    setPendingChanges,
    pendingDivisionNames,
    setPendingDivisionNames,
    pendingOperations,
    setPendingOperations,
    showOperationSave,
    setShowOperationSave,
    savingOperations,
    setSavingOperations,
    dirtySection,
    setDirtySection,
    pendingSection,
    setPendingSection,
    saveDestination,
    setSaveDestination,
    availableTeams,
    setAvailableTeams,
    tournamentInvitations,
    setTournamentInvitations,
    maxTeamsLimit,
    setMaxTeamsLimit,
    maxRosterLimit,
    setMaxRosterLimit,
    competitionFormat,
    setCompetitionFormat,
    pointRules,
    setPointRules,
    storedFixtureDates,
    setStoredFixtureDates,
    stageByFixture,
    setStageByFixture,
    leagueSettings,
    setLeagueSettings,
    numberRequest,
    setNumberRequest,
  } = estado
  const isFootballKnockout = competitionFormat === 'knockout' && data?.tournament?.discipline?.code === 'futbol' && isFootballBracketModality(data?.tournament?.modality?.code)
  const isBasketball = data?.tournament?.discipline?.code === 'baloncesto' && data?.tournament?.modality?.code === '3x3'

  const { loadTournament } = createLoadTournament(estado)

  useEffect(() => {
    loadedRef.current = false
    void loadTournament()
  }, [params.id])

  // Marcadores y eventos en vivo: cuando otro dispositivo cambia un partido de este torneo, se vuelven a leer los datos sin recargar la página.
  useLiveRefresh(
    `tournament-live-${params.id}`,
    [
      { table: 'matches', belongs: (row) => matchIdsRef.current.has(String(row.id)) },
      { table: 'match_events', belongs: (row) => !row.match_id || matchIdsRef.current.has(String(row.match_id)) },
    ],
    () => window.dispatchEvent(new CustomEvent('athlonx-tournament-updated'))
  )

  // Limpia modales y operaciones temporales al cambiar de torneo o abrir la ruta.
  useEffect(() => {
    setMessage('')
    setPendingChanges(null)
    setPendingDivisionNames(null)
    setPendingOperations([])
    setShowOperationSave(false)
    setDirtySection(null)
    setPendingSection(null)
    setSaveDestination(null)
    setNumberRequest(null)
  }, [params.id])

  useEffect(() => {
    const refreshTournament = () => void loadTournament({ preserveEditMode: true })
    window.addEventListener('athlonx-tournament-updated', refreshTournament)
    return () => window.removeEventListener('athlonx-tournament-updated', refreshTournament)
  }, [params.id])

  useEffect(() => {
    if (searchParams.get('tab') === 'convocatorias') {
      setSection('convocatorias')
    }
  }, [searchParams])

  useEffect(() => {
    if (section === 'generador' && (!currentUserId || currentUserId !== ownerId)) setSection('resumen')
  }, [currentUserId, ownerId, section])

  // Redirige a las tablas cuando el formato no utiliza eliminación directa.
  useEffect(() => {
    // Rugby se juega por tabla; solo fútbol y baloncesto usan llaves.
    if ((competitionFormat === 'quick_league' || data?.tournament?.discipline?.code === 'rugby') && section === 'llaves') {
      setSection('tablas')
    }
    if (isFootballKnockout && section === 'fixtures') {
      setSection('llaves')
    }
    if (data?.tournament?.is_quick && section === 'convocatorias') {
      setSection('resumen')
    }
  }, [competitionFormat, data?.tournament?.discipline?.code, data?.tournament?.is_quick, isFootballKnockout, section])

  // El modo edición es del creador; el staff de partidos también lo usa, pero solo para dirigir partidos.
  useEffect(() => {
    if (!currentUserId || (currentUserId !== ownerId && !runsMatches)) setEditMode(false)
  }, [currentUserId, ownerId, runsMatches])

  return {
    ...estado,
    isFootballKnockout,
    isBasketball,
    loadTournament,
  }
}
