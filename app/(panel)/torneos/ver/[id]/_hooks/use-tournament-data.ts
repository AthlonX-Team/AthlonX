'use client'

import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useLiveRefresh } from '../../../../../../lib/live-refresh';
import { basketball } from '../../../../../../lib/basketball';
import { isLeagueFormat } from '../../../../../../lib/league';
import type { LeagueSettings } from '../../../../../../Components/torneo/league-generator';
import { supabase } from '../../../../../../lib/supabase';
import { mergeTeamSummaries, normalizeDivisionName } from '../_lib/tournament-utils';
import { Discipline, EditHistory, Match, MatchEvent, MatchEventCorrection, Modality, ModalityRule, PendingChange, PendingOperation, PlayerSummary, PointRules, RosterEntry, StandingAdjustment, TeamSummary, TournamentFixtureCallup, TournamentFixtureCallupPlayer, TournamentInvitation, TournamentPayload } from '../_lib/types';

// Estado, carga y efectos del torneo. Devuelve todo lo que declara el bloque.
export function useTournamentData() {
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
  const isFootballEightKnockout = competitionFormat === 'knockout'
    && data?.tournament?.discipline?.code === 'futbol'
    && data?.tournament?.modality?.code === 'futbol-8'
  const isBasketball = data?.tournament?.discipline?.code === 'baloncesto' && data?.tournament?.modality?.code === '3x3'

  async function loadTournament() {
    if (!supabase || !params.id) {
      setError('No se pudo identificar el torneo.')
      setLoading(false)
      return
    }
    if (!loadedRef.current) setLoading(true)
    const [{ data: response, error: tournamentError }, { data: historyRows }, { data: ownerRow }, { data: userData }, { data: disciplineRows }, { data: modalityRows }, { data: teamRows }, { data: teamDivisionRows }, { data: playerRows }, { data: adjustmentRows }, { data: fixtureRows }] = await Promise.all([
      supabase.rpc('get_public_tournament_profile', { p_tournament_id: params.id }),
      supabase.from('tournament_edit_history').select('id, edited_by, changes, created_at').eq('tournament_id', params.id).order('created_at', { ascending: false }),
      supabase.from('tournaments').select('created_by, is_quick').eq('id', params.id).maybeSingle(),
      supabase.auth.getUser(),
      supabase.from('disciplines').select('id, code, name').eq('is_active', true).order('name'),
      supabase.from('sport_modalities').select('id, code, name, discipline_id').eq('is_active', true).order('name'),
      supabase.from('teams').select('id, name, athlonx_code, handle, organization_id, discipline_id, created_by').eq('is_public', true).eq('is_official', true).order('name'),
      supabase.from('team_division_catalog').select('id, team_id, name').order('name'),
      supabase.from('players').select('id, full_name, shirt_number, position, user_id').eq('is_official', true).order('full_name'),
      supabase.from('tournament_standing_adjustments').select('tournament_id, division_id, team_id, points_adjustment, reason').eq('tournament_id', params.id),
      supabase.from('fixtures').select('id, date_number, stage').eq('tournament_id', params.id).order('date_number'),
    ])
    if (tournamentError) {
      setError(tournamentError.message)
      setLoading(false)
      return
    }
    const payload = response as TournamentPayload
    const tournamentTeamIds = (payload.teams ?? []).map((team) => team.id)
    const { data: tournamentTeamMetadata } = tournamentTeamIds.length
      ? await supabase
          .from('teams')
          .select('id, is_official, contact_phone')
          .in('id', tournamentTeamIds)
      : { data: [] }
    const teamMetadataById = new Map(
      (tournamentTeamMetadata ?? []).map((team) => [
        team.id,
        {
          is_official: team.is_official,
          contact_phone: team.contact_phone,
        },
      ]),
    )
    // Evita mostrar varias veces el mismo equipo temporal creado por reintentos anteriores.
    const temporaryTeamKeys = new Set<string>()
    const deduplicatedTeams = (payload.teams ?? []).filter((team) => {
      if (team.is_official) return true
      const key = `${normalizeDivisionName(team.name)}|${team.division_id}`
      if (temporaryTeamKeys.has(key)) return false
      temporaryTeamKeys.add(key)
      return true
    })
    const normalizedTeams = deduplicatedTeams.map((team) => ({
      ...team,
      is_official: teamMetadataById.get(team.id)?.is_official ?? team.is_official ?? true,
      contact_phone: teamMetadataById.get(team.id)?.contact_phone ?? team.contact_phone ?? null,
    }))
    const tournamentWithQuickFlag = payload.tournament
      ? {
          ...payload.tournament,
          is_quick: Boolean(ownerRow?.is_quick ?? payload.tournament.is_quick),
        }
      : null
    const normalizedPayload: TournamentPayload = {
      ...payload,
      tournament: tournamentWithQuickFlag,
      teams: normalizedTeams,
    }
    const selectedModalityId = normalizedPayload.tournament?.modality?.id || ''
    const { data: competitionSettings } = await supabase
      .from('tournament_competition_settings')
        .select('competition_format, max_teams, max_roster_size, round_robin_legs, qualifying_teams_per_group, courts_count, half_duration_minutes, halftime_duration_minutes, interval_between_matches_minutes, points_for_win, points_for_draw, points_for_loss')
      .eq('tournament_id', params.id)
      .maybeSingle()
    const { data: modalityRuleRow } = selectedModalityId
      ? await supabase
          .from('sport_modality_rules')
          .select('modality_id, players_on_field, max_roster_size, substitutions_allowed, substitutions_unlimited')
          .eq('modality_id', selectedModalityId)
          .maybeSingle()
      : { data: null }
    const matchIds = (normalizedPayload.matches ?? []).map((match) => match.id)
    matchIdsRef.current = new Set(matchIds)
    const { data: courtRows } = matchIds.length
      ? await supabase
        .from('matches')
        .select(
          'id, court_number, period, elapsed_seconds, first_half_seconds, '
          + 'second_half_seconds, started_at, is_paused, '
          + 'shootout_local_score, shootout_visitor_score, '
          + 'match_phase, overtime_minutes, overtime_started_at, basketball_version',
        )
        .in('id', matchIds)
      : { data: [] }
    const courtByMatch = new Map(
      (courtRows ?? []).map((row) => [row.id, row.court_number]),
    )
    normalizedPayload.matches = normalizedPayload.matches.map((match) => ({
      ...match,
      ...(courtRows ?? []).find((row) => row.id === match.id),
      court_number: courtByMatch.get(match.id) ?? null,
    })) as Match[]
    setData(normalizedPayload)
    loadedRef.current = true
    const basketballTournament = normalizedPayload.tournament?.discipline?.code === 'baloncesto' && normalizedPayload.tournament?.modality?.code === '3x3'
    setMaxTeamsLimit(basketballTournament ? basketball.teams : Number(competitionSettings?.max_teams) || null)
    setMaxRosterLimit(basketballTournament ? basketball.maxRoster : Number(competitionSettings?.max_roster_size) || null)
    setCompetitionFormat(competitionSettings?.competition_format || '')
    const footballRules = normalizedPayload.tournament?.discipline?.code === 'futbol'
    setPointRules({ win: Number(competitionSettings?.points_for_win ?? (footballRules ? 3 : 4)), draw: Number(competitionSettings?.points_for_draw ?? (footballRules ? 1 : 2)), loss: Number(competitionSettings?.points_for_loss ?? 0) })
    setStageByFixture(Object.fromEntries((fixtureRows ?? []).map((fixture) => [fixture.id, fixture.stage || 'league'])))
    // Rugby sin configuración guardada: todos contra todos a una vuelta y tiempos de la modalidad.
    const sevens = normalizedPayload.tournament?.modality?.code !== 'xv'
    setLeagueSettings({
      format: isLeagueFormat(competitionSettings?.competition_format) ? competitionSettings.competition_format : 'round_robin',
      legs: Number(competitionSettings?.round_robin_legs) || 1,
      playoffTeams: Number(competitionSettings?.qualifying_teams_per_group) === 2 ? 2 : 4,
      courts: Number(competitionSettings?.courts_count) || 1,
      halfMinutes: Number(competitionSettings?.half_duration_minutes) || (sevens ? 7 : 40),
      halftimeMinutes: competitionSettings?.halftime_duration_minutes ?? (sevens ? 2 : 10),
      intervalMinutes: competitionSettings?.interval_between_matches_minutes ?? 10,
    })
    setStoredFixtureDates(Array.from(new Set(
      (fixtureRows ?? []).map((fixture) => Number(fixture.date_number)),
    )).filter(Number.isFinite).sort((left, right) => left - right))
    setModalityRule((modalityRuleRow as ModalityRule | null) || null)
    setHistory((historyRows ?? []) as EditHistory[])
    setStandingAdjustments((adjustmentRows ?? []) as StandingAdjustment[])
    setCurrentUserId(userData.user?.id || '')
    setOwnerId(ownerRow?.created_by || '')
    setAvailableDisciplines((disciplineRows ?? []) as Discipline[])
    setAvailableModalities((modalityRows ?? []) as Modality[])
    const officialPlayers = (playerRows ?? []) as PlayerSummary[]
    setAvailablePlayers(officialPlayers)
    setOfficialPlayerId(officialPlayers.find((player) => player.user_id === userData.user?.id)?.id || '')
    const teamIds = (teamRows ?? []).map((team) => team.id)
    const { data: legacyDivisionRows } = teamIds.length
      ? await supabase.from('team_players').select('team_id, players(division)').in('team_id', teamIds)
      : { data: [] }
    const divisionNamesByTeam = new Map<string, Set<string>>()
    for (const row of (teamDivisionRows ?? []) as Array<{ team_id: string; name: string }>) {
      if (!divisionNamesByTeam.has(row.team_id)) divisionNamesByTeam.set(row.team_id, new Set())
      divisionNamesByTeam.get(row.team_id)?.add(row.name)
    }
    for (const row of (legacyDivisionRows ?? []) as Array<{ team_id: string; players: { division: string | null } | null }>) {
      const name = row.players?.division?.trim()
      if (!name) continue
      if (!divisionNamesByTeam.has(row.team_id)) divisionNamesByTeam.set(row.team_id, new Set())
      divisionNamesByTeam.get(row.team_id)?.add(name)
    }
    setAvailableTeams(mergeTeamSummaries((teamRows ?? []).map((team) => ({ ...team, divisionNames: Array.from(divisionNamesByTeam.get(team.id) ?? []) })) as TeamSummary[]))
    const { data: invitationRows } = await supabase
      .from('tournament_team_invitations')
      .select('id, team_id, division_id, status, created_at, responded_at')
      .eq('tournament_id', params.id)
      .order('created_at', { ascending: false })
    setTournamentInvitations((invitationRows ?? []) as TournamentInvitation[])
    if (ownerRow?.created_by === userData.user?.id) setEditMode(new URLSearchParams(window.location.search).get('editar') === '1')
    if (normalizedPayload.tournament) {
      const matchIds = (payload.matches ?? []).map((match) => match.id)
      if (matchIds.length) {
        const { data: eventRows } = await supabase
          .from('match_events')
          .select(
            'id, match_id, team_id, player_id, event_type, points, match_second, '
            + 'created_at, is_corrected, correction_reason, corrected_at'
          )
          .in('match_id', matchIds)
        setMatchEvents((eventRows ?? []) as unknown as MatchEvent[])
        const { data: correctionRows } = await supabase
          .from('match_event_corrections')
          .select(
            'id, match_event_id, match_id, event_type, points_removed, reason, created_at'
          )
          .in('match_id', matchIds)
          .order('created_at', { ascending: false })
        setMatchEventCorrections((correctionRows ?? []) as MatchEventCorrection[])
      } else {
        setMatchEvents([])
        setMatchEventCorrections([])
      }
      const teamIds = (payload.teams ?? []).map((team) => team.id)
      if (teamIds.length) {
        const { data: links } = await supabase.from('team_players').select('team_id, division_id, player_id, is_substitute').in('team_id', teamIds)
        const playerIds = (links ?? []).map((link) => link.player_id)
        const { data: players } = playerIds.length ? await supabase.from('players').select('id, user_id, full_name, shirt_number, position, is_official, claimed_player_id').in('id', playerIds) : { data: [] }
        const claimedIds = (players ?? []).map((player) => player.claimed_player_id).filter(Boolean) as string[]
        const { data: claimedPlayers } = claimedIds.length ? await supabase.from('players').select('id, user_id, full_name, shirt_number, position, is_official, claimed_player_id').in('id', claimedIds) : { data: [] }
        const playerMap = new Map([...(players ?? []), ...(claimedPlayers ?? [])].map((player) => [player.id, player]))
        const teamDivisionNameById = new Map((teamDivisionRows ?? []).map((division) => [`${division.team_id}:${division.id}`, division.name]))
        setRosters((links ?? []).flatMap((link) => { const player = playerMap.get(link.player_id); const displayPlayer = player?.claimed_player_id ? playerMap.get(player.claimed_player_id) || player : player; return displayPlayer ? [{ team_id: link.team_id, division_id: link.division_id || null, division_name: teamDivisionNameById.get(`${link.team_id}:${link.division_id}`) || null, player_id: player.id, user_id: displayPlayer.user_id || null, full_name: displayPlayer.full_name, shirt_number: displayPlayer.shirt_number, position: displayPlayer.position || null, is_substitute: link.is_substitute, is_official: player.is_official, claimed_player_id: player.claimed_player_id || null }] : [] }))
      } else setRosters([])
      const fixtureIds = Array.from(new Set((payload.matches ?? []).map((match) => match.fixture_id)))
      if (fixtureIds.length) {
        const { data: callupRows } = await supabase
          .from('tournament_fixture_callups')
          .select('id, fixture_id, team_id, division_id, status, deadline_at')
          .eq('tournament_id', params.id)
          .in('fixture_id', fixtureIds)
        const callupIds = (callupRows ?? []).map((callup) => callup.id)
        const { data: callupPlayerRows } = callupIds.length
          ? await supabase.from('tournament_fixture_callup_players').select('callup_id, player_id, state, shirt_number').in('callup_id', callupIds)
          : { data: [] }
        setFixtureCallups((callupRows ?? []) as TournamentFixtureCallup[])
        setFixtureCallupPlayers((callupPlayerRows ?? []) as TournamentFixtureCallupPlayer[])
      } else {
        setFixtureCallups([])
        setFixtureCallupPlayers([])
      }
    }
    if (!normalizedPayload.tournament) setError('Este torneo no está disponible.')
    setLoading(false)
  }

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
    () => window.dispatchEvent(new CustomEvent('athlonx-tournament-updated')),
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
    const refreshTournament = () => void loadTournament()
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
    if (isFootballEightKnockout && section === 'fixtures') {
      setSection('llaves')
    }
    if (data?.tournament?.is_quick && section === 'convocatorias') {
      setSection('resumen')
    }
  }, [competitionFormat, data?.tournament?.discipline?.code, data?.tournament?.is_quick, isFootballEightKnockout, section])

  useEffect(() => {
    if (!currentUserId || currentUserId !== ownerId) setEditMode(false)
  }, [currentUserId, ownerId])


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
    isFootballEightKnockout,
    isBasketball,
    loadTournament,
  }
}
