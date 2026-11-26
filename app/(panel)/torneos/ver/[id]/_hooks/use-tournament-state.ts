import { useParams, useRouter, useSearchParams } from 'next/navigation'
import { useRef, useState } from 'react'
import type { LeagueSettings } from '../../../../../../Components/torneo/league-generator'
import {
  Discipline,
  EditHistory,
  MatchEvent,
  MatchEventCorrection,
  Modality,
  ModalityRule,
  PendingChange,
  PendingOperation,
  PlayerSummary,
  PointRules,
  RosterEntry,
  StandingAdjustment,
  TeamSummary,
  TournamentFixtureCallup,
  TournamentFixtureCallupPlayer,
  TournamentInvitation,
  TournamentPayload,
} from '../_lib/types'

// Estado del torneo: parámetros de la ruta, datos, selección de sección y referencias.
export function useTournamentState() {
  const params = useParams<{ id: string }>()
  const router = useRouter()
  const searchParams = useSearchParams()
  const [data, setData] = useState<TournamentPayload | null>(null)
  const [history, setHistory] = useState<EditHistory[]>([])
  const [rosters, setRosters] = useState<RosterEntry[]>([])
  const [fixtureCallups, setFixtureCallups] = useState<TournamentFixtureCallup[]>([])
  const [fixtureCallupPlayers, setFixtureCallupPlayers] = useState<TournamentFixtureCallupPlayer[]>([])
  const [matchEvents, setMatchEvents] = useState<MatchEvent[]>([])
  const [matchEventCorrections, setMatchEventCorrections] = useState<MatchEventCorrection[]>([])
  const [standingAdjustments, setStandingAdjustments] = useState<StandingAdjustment[]>([])
  const [ownerId, setOwnerId] = useState('')
  // Creador o staff con permiso de árbitro vigente: puede dirigir los partidos (tournament_runs_matches).
  const [runsMatches, setRunsMatches] = useState(false)
  const [availableDisciplines, setAvailableDisciplines] = useState<Discipline[]>([])
  const [availableModalities, setAvailableModalities] = useState<Modality[]>([])
  const [availablePlayers, setAvailablePlayers] = useState<PlayerSummary[]>([])
  const [modalityRule, setModalityRule] = useState<ModalityRule | null>(null)
  const [officialPlayerId, setOfficialPlayerId] = useState('')
  const [section, setSection] = useState<'resumen' | 'tablas' | 'llaves' | 'equipos' | 'convocatorias' | 'fixtures' | 'generador' | 'partidos' | 'general' | 'historial'>('resumen')
  const [editMode, setEditMode] = useState(false)
  const [currentUserId, setCurrentUserId] = useState('')
  const [loading, setLoading] = useState(true)
  // Después de la primera carga, las recargas son silenciosas: no se vuelve a mostrar el esqueleton.
  const loadedRef = useRef(false)
  // Partidos del torneo; el canal en tiempo real los usa para filtrar los cambios que sí son de esta pantalla.
  const matchIdsRef = useRef<Set<string>>(new Set())
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [isFootball, setIsFootball] = useState(false)
  const [tiebreakers, setTiebreakers] = useState<string[]>([])
  const [pendingChanges, setPendingChanges] = useState<Record<string, PendingChange> | null>(null)
  const [pendingDivisionNames, setPendingDivisionNames] = useState<string[] | null>(null)
  const [pendingOperations, setPendingOperations] = useState<PendingOperation[]>([])
  const [showOperationSave, setShowOperationSave] = useState(false)
  const [savingOperations, setSavingOperations] = useState(false)
  const [dirtySection, setDirtySection] = useState<string | null>(null)
  const [pendingSection, setPendingSection] = useState<typeof section | null>(null)
  const [saveDestination, setSaveDestination] = useState<typeof section | null>(null)
  const [availableTeams, setAvailableTeams] = useState<TeamSummary[]>([])
  const [tournamentInvitations, setTournamentInvitations] = useState<TournamentInvitation[]>([])
  const [maxTeamsLimit, setMaxTeamsLimit] = useState<number | null>(null)
  const [maxRosterLimit, setMaxRosterLimit] = useState<number | null>(null)
  const [competitionFormat, setCompetitionFormat] = useState('')
  const [pointRules, setPointRules] = useState<PointRules | null>(null)
  const [storedFixtureDates, setStoredFixtureDates] = useState<number[]>([])
  const [stageByFixture, setStageByFixture] = useState<Record<string, string>>({})
  const [leagueSettings, setLeagueSettings] = useState<LeagueSettings | null>(null)
  const [numberRequest, setNumberRequest] = useState<{ teamId: string; playerId: string; playerName: string; currentNumber: number | null } | null>(null)

  return {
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
    runsMatches,
    setRunsMatches,
    setOwnerId,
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
  }
}
