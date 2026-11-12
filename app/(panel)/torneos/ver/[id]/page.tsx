'use client'

import { useParams, useRouter, useSearchParams } from 'next/navigation'
import { ArrowLeft, Check, CircleAlert, Pencil, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useLiveRefresh } from '../../../../../lib/live-refresh'
import { QuickTournamentTeamsSection } from '../../../../../Components/quick-tournament-teams-section'
import { TournamentTeamsSection } from '../../../../../Components/torneo/teams-section'
import { TournamentCallupsPanel } from '../../../../../Components/tournament-callups-panel'
import { TournamentFixtureGenerator } from '../../../../../Components/tournament-fixture-generator'
import { TournamentKnockoutBracket } from '../../../../../Components/tournament-knockout-bracket'
import { BasketballTournamentPanels } from '../../../../../Components/basketball-tournament-panels'
import { basketball } from '../../../../../lib/basketball'
import { Badge, Button, Notice } from '../../../../../Components/mi-equipo/ui';
import { isLeagueFormat, leagueFormats } from '../../../../../lib/league'
import type { LeagueSettings, ScheduleDate } from '../../../../../Components/torneo/league-generator'
import { SaveBar, StatTile, StatusBadge, TournamentHero, TournamentTabs, defaultMeta, sportOf, type SaveBarItem } from '../../../../../Components/torneo/ui'
import { StandingsSection } from '../../../../../Components/torneo/standings';
import { supabase } from '../../../../../lib/supabase'
import { EditHistorySection } from './_components/edit-history';
import { FixtureListSection } from './_components/fixture-list';
import { GeneralInfoSection } from './_components/general-info-section';
import { MatchesSection } from './_components/matches-section';
import { PlayerNumberRequestModal, TournamentShell } from './_components/modals-and-shell';
import { SummarySection } from './_components/summary-section';
import { TeamFixtureCallupDates } from './_components/teams-section';
import { addMinutesToTime, addWeeksToDate, buildFootballDivisionSchedule, buildRugbyDivisionSchedule, orderDivisionSchedules } from './_lib/fixture-helpers';
import { formatDateRange, formatEditValue, mergeTeamSummaries, normalizeDivisionName, teamIdentityKey } from './_lib/tournament-utils';
import { AutomaticDivisionConfig, Discipline, EditHistory, EditValues, FixtureDateChange, FixtureMatchChange, FixtureNewMatch, FixtureTimeChange, ManualPairing, Match, MatchEvent, MatchEventCorrection, Modality, ModalityRule, PendingChange, PendingOperation, PlayerSummary, PointRules, RosterEntry, StandingAdjustment, TeamSummary, TournamentFixtureCallup, TournamentFixtureCallupPlayer, TournamentInvitation, TournamentPayload, TournamentTeam } from './_lib/types';



export default function PublicTournamentPage() {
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

  if (loading) return <TournamentShell><div aria-busy="true" aria-label="Cargando torneo" className="space-y-5"><div className="h-[120px] animate-pulse rounded-2xl bg-[var(--ax-surface-raised)] sm:h-[200px] sm:rounded-[20px]" /><div className="flex gap-5 px-4 sm:px-6"><div className="-mt-10 h-[76px] w-[76px] shrink-0 animate-pulse rounded-[14px] bg-[var(--ax-surface)] ring-4 ring-[var(--ax-bg)] sm:-mt-16 sm:h-[120px] sm:w-[120px]" /><div className="flex-1 space-y-3 pt-3"><div className="h-4 w-40 animate-pulse rounded-md bg-[var(--ax-surface-raised)]" /><div className="h-8 w-72 max-w-full animate-pulse rounded-md bg-[var(--ax-surface-raised)]" /></div></div><div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{Array.from({ length: 4 }, (_, index) => <div key={index} className="h-[104px] animate-pulse rounded-[14px] bg-[var(--ax-surface)]" />)}</div></div></TournamentShell>
  if (error || !data?.tournament) return <TournamentShell><Notice tone="danger" icon={CircleAlert}>{error || 'Este torneo no está disponible.'}</Notice></TournamentShell>
  if (data.tournament.discipline?.code === 'baloncesto' && data.tournament.modality?.code !== '3x3') return <TournamentShell><Notice icon={CircleAlert}>La gestión de baloncesto está disponible para la modalidad 3x3. Esta modalidad todavía no tiene reglas habilitadas.</Notice></TournamentShell>

  const tournament = { ...data.tournament, fixtureMatches: data.matches ?? [] }
  const teams = data.teams ?? []
  const uniqueTeams = Array.from(new Map(teams.map((team) => [team.id, team])).values())
  const matches = data.matches ?? []
  const dates = Array.from(new Set([
    ...matches.map((match) => match.date_number),
    ...storedFixtureDates,
  ])).sort((left, right) => left - right)
  const fixtureDates = Array.from(new Map(matches.map((match) => [match.fixture_id, { fixtureId: match.fixture_id, dateNumber: match.date_number, calendarDate: match.calendar_date }])).values()).sort((left, right) => left.dateNumber - right.dateNumber)
  const showKnockout = competitionFormat !== 'quick_league'
  const showFixtureSections = !isFootballEightKnockout
  const canManage = Boolean(currentUserId && currentUserId === ownerId)
  const basketballPanel = (value: 'resumen' | 'tablas' | 'fixtures' | 'partidos' | 'equipos' | 'general') => <BasketballTournamentPanels tournamentId={tournament.id} tournamentName={tournament.name} section={value} canManage={canManage && (value !== 'partidos' || editMode)} />
  const disciplines = availableDisciplines.length ? availableDisciplines : tournament.discipline ? [tournament.discipline] : []
  const modalities = availableModalities.length ? availableModalities : tournament.modality ? [{ ...tournament.modality, discipline_id: tournament.discipline?.id }] : []

  function requestSave(values: EditValues, divisionNames: string[], rules: PointRules) {
    const before: EditValues = { name: tournament.name, season: tournament.season || '', status: tournament.status, start_date: tournament.start_date || '', end_date: tournament.end_date || '', country: tournament.country || 'Panamá', location: tournament.location || '', discipline_id: tournament.discipline?.id || '', modality_id: tournament.modality?.id || '' }
    const labels: Record<keyof EditValues, string> = { name: 'Nombre', season: 'Temporada', status: 'Estado', start_date: 'Fecha inicial', end_date: 'Fecha final', country: 'País', location: 'Ciudad', discipline_id: 'Disciplina', modality_id: 'Modalidad' }
    const changes = Object.keys(values).reduce<Record<string, PendingChange>>((current, key) => { const field = key as keyof EditValues; if (before[field] !== values[field]) current[field] = { label: labels[field], before: formatEditValue(field, before[field], disciplines, modalities), after: formatEditValue(field, values[field], disciplines, modalities), beforeValue: before[field] || null, afterValue: values[field] || null }; return current }, {})
    if (!values.name.trim() || !values.start_date) return setMessage('Completa el nombre y la fecha de inicio del torneo.')
    if (![rules.win, rules.draw, rules.loss].every((value) => Number.isInteger(value) && value >= 0)) return setMessage('Los puntos deben ser números enteros de 0 o más.')
    const currentRules = pointRules ?? { win: 4, draw: 2, loss: 0 }
    const ruleFields: [keyof PointRules, string][] = [['win', 'Puntos por victoria'], ['draw', 'Puntos por empate'], ['loss', 'Puntos por derrota']]
    for (const [key, label] of ruleFields) {
      if (rules[key] !== currentRules[key]) changes[`points_${key}`] = { label, before: String(currentRules[key]), after: String(rules[key]), beforeValue: String(currentRules[key]), afterValue: String(rules[key]) }
    }
    const currentDivisionNames = data.divisions.map((division) => division.name)
    const divisionChanged = currentDivisionNames.length !== divisionNames.length || currentDivisionNames.some((name, index) => normalizeDivisionName(name) !== normalizeDivisionName(divisionNames[index] || ''))
    const selectedNames = new Set(divisionNames.map(normalizeDivisionName))
    const removedDivisions = data.divisions.filter((division) => !selectedNames.has(normalizeDivisionName(division.name)))
    if (removedDivisions.some((division) => teams.some((team) => team.division_id === division.id) || matches.some((match) => normalizeDivisionName(match.division_name || '') === normalizeDivisionName(division.name)))) return setMessage('No se puede eliminar una división que ya tiene equipos o partidos vinculados.')
    if (!Object.keys(changes).length && !divisionChanged) return setMessage('No hay cambios nuevos para guardar.')
    if (divisionChanged) changes.divisions = { label: 'Divisiones', before: currentDivisionNames.join(' · ') || 'Sin divisiones', after: divisionNames.join(' · ') || 'Sin divisiones', beforeValue: null, afterValue: null }
    setMessage('')
    setPendingDivisionNames(divisionNames)
    setPendingChanges(changes)
  }

  function requestSection(nextSection: typeof section) {
    if (nextSection === section) return
    if (editMode && dirtySection === section) {
      setPendingSection(nextSection)
      return
    }
    setSection(nextSection)
  }

  function discardUnsavedChanges() {
    if (!pendingSection) return
    setDirtySection(null)
    setSection(pendingSection)
    setPendingSection(null)
    setMessage('')
  }

  function saveBeforeNavigate() {
    if (section === 'general') {
      setSaveDestination(pendingSection)
      setPendingSection(null)
      const form = document.getElementById('edit-tournament-form') as HTMLFormElement | null
      form?.requestSubmit()
    }
  }

  async function confirmSave(password: string) {
    if (!supabase || !pendingChanges || !tournament) return
    const { data: userData } = await supabase.auth.getUser()
    if (!userData.user?.email) return setMessage('No se pudo identificar el correo de la cuenta.')
    const { error: reauthError } = await supabase.auth.signInWithPassword({ email: userData.user.email, password })
    if (reauthError) return setMessage('La contraseña no es correcta. No se guardaron cambios.')
    const changes: Partial<EditValues> = Object.fromEntries(Object.entries(pendingChanges).filter(([field]) => field !== 'divisions' && !field.startsWith('points_')).map(([field, change]) => [field, change.afterValue]))
    if (Object.keys(changes).length) {
      const { error: updateError } = await supabase.from('tournaments').update(changes).eq('id', tournament.id).eq('created_by', userData.user.id)
      if (updateError) return setMessage(updateError.message)
    }
    if (Object.keys(pendingChanges).some((field) => field.startsWith('points_'))) {
      const next: PointRules = { win: Number(pendingChanges.points_win?.afterValue ?? pointRules?.win ?? 4), draw: Number(pendingChanges.points_draw?.afterValue ?? pointRules?.draw ?? 2), loss: Number(pendingChanges.points_loss?.afterValue ?? pointRules?.loss ?? 0) }
      const pointColumns = { points_for_win: next.win, points_for_draw: next.draw, points_for_loss: next.loss }
      const { data: settingsRow, error: lookupError } = await supabase.from('tournament_competition_settings').select('tournament_id').eq('tournament_id', tournament.id).maybeSingle()
      if (lookupError) return setMessage(lookupError.message)
      const { error: rulesError } = settingsRow
        ? await supabase.from('tournament_competition_settings').update(pointColumns).eq('tournament_id', tournament.id)
        : await supabase.from('tournament_competition_settings').insert({ tournament_id: tournament.id, competition_format: 'round_robin', ...pointColumns })
      if (rulesError) return setMessage(rulesError.message)
      setPointRules(next)
    }
    if (pendingDivisionNames) {
      const currentDivisions = data?.divisions ?? []
      const selectedNames = new Set(pendingDivisionNames.map(normalizeDivisionName))
      const removedDivisionIds = currentDivisions.filter((division) => !selectedNames.has(normalizeDivisionName(division.name))).map((division) => division.id)
      const currentNames = new Set(currentDivisions.map((division) => normalizeDivisionName(division.name)))
      const addedDivisionNames = pendingDivisionNames.filter((name) => !currentNames.has(normalizeDivisionName(name)))
      if (removedDivisionIds.length) {
        const { error: deleteError } = await supabase.from('tournament_divisions').delete().eq('tournament_id', tournament.id).in('id', removedDivisionIds)
        if (deleteError) return setMessage(deleteError.message)
      }
      if (addedDivisionNames.length) {
        const { error: insertError } = await supabase.from('tournament_divisions').insert(addedDivisionNames.map((name, index) => ({ tournament_id: tournament.id, name, sort_order: currentDivisions.length + index })))
        if (insertError) return setMessage(insertError.message)
      }
    }
    setPendingChanges(null)
    setPendingDivisionNames(null)
    setDirtySection(null)
    const destination = saveDestination || pendingSection
    setPendingSection(null)
    setSaveDestination(null)
    setMessage('Cambios guardados correctamente.')
    await loadTournament()
    if (destination) setSection(destination)
  }

  function queueOperation(operation: Omit<PendingOperation, 'id'>) {
    setPendingOperations((current) => [
      ...current,
      { ...operation, id: `${operation.kind}-${Date.now()}-${current.length}` },
    ])
    setMessage('')
  }

  function requestScheduleFixture(scheduleDates: ScheduleDate[], settings: LeagueSettings, summary: string) {
    queueOperation({
      title: summary === 'Semifinales' || summary === 'Final' ? `Generar ${summary.toLowerCase()}` : 'Generar fixture de liga',
      kind: 'generate-fixture',
      payload: { mode: 'schedule', dates: JSON.stringify(scheduleDates), settings: JSON.stringify(settings) },
      changes: [
        { label: 'Fixture', before: 'Sin cambios', after: summary, beforeValue: null, afterValue: summary },
        { label: 'Formato', before: 'Sin cambios', after: `${leagueFormats[settings.format]} · ${settings.legs === 2 ? 'ida y vuelta' : `${settings.legs} vuelta${settings.legs === 1 ? '' : 's'}`} · ${settings.courts} cancha${settings.courts === 1 ? '' : 's'}`, beforeValue: null, afterValue: settings.format },
      ],
    })
  }

  // Crea las fechas calculadas por el generador de liga y guarda formato y tiempos.
  async function performScheduleFixture(operation: PendingOperation): Promise<string | null> {
    if (!supabase || !canManage) return 'No tienes permisos para generar fixtures.'
    const scheduleDates = JSON.parse(operation.payload.dates || '[]') as ScheduleDate[]
    const settings = JSON.parse(operation.payload.settings || '{}') as LeagueSettings
    if (!scheduleDates.length) return 'No hay partidos para programar.'
    const { error: settingsError } = await supabase.from('tournament_competition_settings').upsert({
      tournament_id: tournament.id,
      competition_format: settings.format,
      round_robin_legs: settings.legs,
      qualifying_teams_per_group: settings.playoffTeams,
      courts_count: settings.courts,
      half_duration_minutes: settings.halfMinutes,
      halftime_duration_minutes: settings.halftimeMinutes,
      interval_between_matches_minutes: settings.intervalMinutes,
    }, { onConflict: 'tournament_id' })
    if (settingsError) return settingsError.message
    const { data: existingFixtureRows, error: lookupError } = await supabase.from('fixtures').select('date_number').eq('tournament_id', tournament.id)
    if (lookupError) return lookupError.message
    const nextDate = Math.max(0, ...(existingFixtureRows ?? []).map((fixture) => Number(fixture.date_number) || 0)) + 1
    const generatedAt = new Date().toISOString()
    const { data: fixtures, error: fixtureError } = await supabase.from('fixtures').insert(scheduleDates.map((date, index) => ({
      tournament_id: tournament.id,
      date_number: nextDate + index,
      calendar_date: date.calendarDate,
      stage: date.stage,
      recesses: date.recesses.length ? date.recesses.map((recess, recessIndex) => ({ id: `recess-${nextDate + index}-${recessIndex + 1}`, time: recess.time, label: `Receso · ${recess.minutes} min` })) : [{ id: `recess-${nextDate + index}-1`, time: null }],
      generated_at: generatedAt,
    }))).select('id, date_number')
    if (fixtureError || !fixtures?.length) return fixtureError?.message || 'No se pudieron crear las fechas.'
    const fixtureByDate = new Map(fixtures.map((fixture) => [fixture.date_number, fixture.id]))
    const rows = scheduleDates.flatMap((date, index) => date.matches.map((match, order) => ({
      fixture_id: fixtureByDate.get(nextDate + index),
      division_id: match.divisionId,
      fixture_order: order,
      local_team_id: match.localTeamId,
      visitor_team_id: match.visitorTeamId,
      court_number: match.court,
      scheduled_time: `${match.time}:00`,
    })))
    const { error: matchesError } = await supabase.from('matches').insert(rows)
    if (matchesError) {
      await supabase.from('fixtures').delete().in('id', fixtures.map((fixture) => fixture.id))
      return matchesError.message
    }
    return null
  }

  function requestUpdateFixture(dateChanges: FixtureDateChange[], timeChanges: FixtureTimeChange[], matchChanges: FixtureMatchChange[], newMatches: FixtureNewMatch[] = [], deletedMatchIds: string[] = []) {
    if (!dateChanges.length && !timeChanges.length && !matchChanges.length && !newMatches.length && !deletedMatchIds.length) return setMessage('No hay cambios nuevos para guardar.')
    const dateSummary = dateChanges.length ? `${dateChanges.length} fecha${dateChanges.length === 1 ? '' : 's'}` : ''
    const timeSummary = timeChanges.length ? `${timeChanges.length} horario${timeChanges.length === 1 ? '' : 's'}` : ''
    const matchSummary = matchChanges.length ? `${matchChanges.length} enfrentamiento${matchChanges.length === 1 ? '' : 's'}` : ''
    const addedSummary = newMatches.length ? `${newMatches.length} enfrentamiento${newMatches.length === 1 ? '' : 's'} agregado${newMatches.length === 1 ? '' : 's'}` : ''
    const deletedSummary = deletedMatchIds.length ? `${deletedMatchIds.length} enfrentamiento${deletedMatchIds.length === 1 ? '' : 's'} eliminado${deletedMatchIds.length === 1 ? '' : 's'}` : ''
    const summary = [dateSummary, timeSummary, matchSummary, addedSummary, deletedSummary].filter(Boolean).join(', ')
    queueOperation({
      title: 'Actualizar fixture',
      kind: 'update-fixture',
      payload: { dateChanges: JSON.stringify(dateChanges), timeChanges: JSON.stringify(timeChanges), matchChanges: JSON.stringify(matchChanges), newMatches: JSON.stringify(newMatches), deletedMatchIds: JSON.stringify(deletedMatchIds) },
      changes: [{ label: 'Fixture', before: 'Configuración actual', after: `${summary} modificados`, beforeValue: null, afterValue: summary }],
    })
    setShowOperationSave(true)
  }

  async function deleteFixture(dateNumber: number) {
    if (!supabase || !canManage) {
      setMessage('No tienes permisos para eliminar fixtures.')
      return
    }
    // Consulta la fecha directamente para incluir fixtures sin partidos asociados.
    const { data: fixtureRows, error: fixtureLookupError } = await supabase
      .from('fixtures')
      .select('id')
      .eq('tournament_id', tournament.id)
      .eq('date_number', dateNumber)
    if (fixtureLookupError) {
      setMessage(fixtureLookupError.message)
      return
    }
    const fixtureIds = (fixtureRows ?? []).map((fixture) => fixture.id)
    if (!fixtureIds.length) {
      setMessage('No se encontró el fixture seleccionado.')
      return
    }
    const { error: matchesError } = await supabase.from('matches').delete().in('fixture_id', fixtureIds)
    if (matchesError) {
      setMessage(matchesError.message)
      return
    }
    const { error: fixtureError } = await supabase.from('fixtures').delete().in('id', fixtureIds)
    if (fixtureError) {
      setMessage(fixtureError.message)
      return
    }
    setMessage(`Fecha ${dateNumber} eliminada correctamente.`)
    await loadTournament()
  }

  async function performGenerateFixture(operation: PendingOperation): Promise<string | null> {
    if (operation.payload.mode === 'schedule') return performScheduleFixture(operation)
    if (isBasketball) return 'Publica el cuadro desde Llaves para generar el fixture 3x3.'
    if (!supabase || !canManage) return 'No tienes permisos para generar fixtures.'
    if (uniqueTeams.length < 2) return 'Agrega al menos dos equipos antes de generar un fixture.'
    const selectedTeamIds = operation.payload.teamIds ? operation.payload.teamIds.split(',').filter(Boolean) : teams.map((team) => team.id)
    const mode = operation.payload.mode || 'automatic'
    const firstMatchTime = operation.payload.firstMatchTime || '08:00'
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(firstMatchTime)) return 'La hora inicial no es válida.'
    const requestedDateCount = mode === 'manual' ? 1 : Number(operation.payload.numberOfDates || 1)
    if (!Number.isInteger(requestedDateCount) || requestedDateCount < 1) return 'La cantidad de fechas no es válida.'
    const datePairings: ManualPairing[][] = Array.from({ length: requestedDateCount }, () => [])

    if (mode === 'manual') {
      const manualPairings = JSON.parse(operation.payload.pairings || '[]') as ManualPairing[]
      const pairsInDate = new Set<string>()
      const teamsInDate = new Set<string>()
      for (const pairing of manualPairings) {
        const localTeam = teams.find((team) => team.id === pairing.localTeamId)
        const visitorTeam = teams.find((team) => team.id === pairing.visitorTeamId)
        if (!localTeam || !visitorTeam || localTeam.id === visitorTeam.id) {
          return 'Todos los enfrentamientos manuales deben tener dos equipos válidos.'
        }
        if (localTeam.division_id !== pairing.divisionId
          || visitorTeam.division_id !== pairing.divisionId) {
          return 'Los equipos de un enfrentamiento deben pertenecer a la misma división.'
        }
        if (teamsInDate.has(localTeam.id) || teamsInDate.has(visitorTeam.id)) {
          return 'Un equipo no puede jugar dos veces en la misma fecha.'
        }
        const pairKey = [localTeam.id, visitorTeam.id].sort().join(':')
        if (pairsInDate.has(pairKey)) return 'Ese enfrentamiento está repetido en la fecha.'
        if (competitionFormat === 'quick_league' && matches.some((match) => {
          const existingKey = [match.local_team_id, match.visitor_team_id].sort().join(':')
          return match.division_id === pairing.divisionId && existingKey === pairKey
        })) {
          return 'Ese enfrentamiento ya existe en otra fecha del todos contra todos.'
        }
        pairsInDate.add(pairKey)
        teamsInDate.add(localTeam.id)
        teamsInDate.add(visitorTeam.id)
      }
      datePairings[0].push(...manualPairings)
    } else {
      const configuredDivision = JSON.parse(operation.payload.divisionConfigs || '[]') as AutomaticDivisionConfig[]
      const divisionSchedules: ManualPairing[][][] = []
      for (const division of data.divisions) {
        const divisionTeams = teams.filter((team) => selectedTeamIds.includes(team.id) && team.division_id === division.id)
        const config = configuredDivision.find((item) => item.divisionId === division.id)
        const requestedMatches = config?.matchesPerTeam ?? config?.matchesPerDate ?? Math.max(divisionTeams.length - 1, 0)
        if (!Number.isInteger(requestedMatches) || requestedMatches < 0 || requestedMatches > Math.max(divisionTeams.length - 1, 0)) return `${division.name} tiene una cantidad inválida de partidos por equipo.`
        if ((divisionTeams.length * requestedMatches) % 2 !== 0) return `${division.name} necesita una cantidad par de participaciones.`
        if (competitionFormat === 'quick_league'
          && requestedMatches * requestedDateCount > Math.max(divisionTeams.length - 1, 0)) {
          return `${division.name} no puede completar todos los enfrentamientos en esas fechas.`
        }
        const minimumDates = requestedMatches > 0 ? 1 : 0
        if (requestedDateCount < minimumDates) return `${division.name} necesita al menos ${minimumDates} fechas.`
        const sportCode = data.tournament?.discipline?.code
        const scheduleBuilder = sportCode === 'futbol' ? buildFootballDivisionSchedule : sportCode === 'rugby' ? buildRugbyDivisionSchedule : null
        if (!scheduleBuilder) return 'Esta disciplina todavía no tiene generador de fixtures.'
        const schedule = scheduleBuilder(
          division.id,
          divisionTeams.map((team) => team.id),
          requestedMatches,
          requestedDateCount,
        )
        if (!schedule) return `No se pudo distribuir aleatoriamente los partidos de ${division.name} en las fechas indicadas.`
        divisionSchedules.push(schedule)
      }
      const orderedDates = orderDivisionSchedules(divisionSchedules, requestedDateCount)
      if (!orderedDates) return 'No se pudo ordenar los partidos sin que un equipo juegue dos veces seguidas. Ajusta la cantidad de partidos, agrega otra división o utiliza un receso manual.'
      orderedDates.forEach((pairings, dateIndex) => datePairings[dateIndex].push(...pairings))
    }

    const totalPairings = datePairings.reduce((total, pairings) => total + pairings.length, 0)
    if (!totalPairings) return 'No se generaron enfrentamientos con la configuración indicada.'
    const { data: competitionSettings } = await supabase
      .from('tournament_competition_settings')
      .select('courts_count, max_teams, half_duration_minutes, halftime_duration_minutes, interval_between_matches_minutes')
      .eq('tournament_id', tournament.id)
      .maybeSingle()
    const courtsCount = Math.max(1, Number(competitionSettings?.courts_count || 1))
    const { data: modalityRules } = tournament.modality?.id
      ? await supabase
          .from('sport_modality_rules')
          .select('half_duration_minutes, halftime_duration_minutes')
          .eq('modality_id', tournament.modality.id)
          .maybeSingle()
      : { data: null }
    const maxTeams = Number(competitionSettings?.max_teams || 0)
    if (maxTeams > 0 && selectedTeamIds.length > maxTeams) {
      return `Este torneo permite un máximo de ${maxTeams} equipos.`
    }
    const halfDuration = Number(
      competitionSettings?.half_duration_minutes
      ?? modalityRules?.half_duration_minutes
      ?? 0,
    )
    const halftimeDuration = Number(
      competitionSettings?.halftime_duration_minutes
      ?? modalityRules?.halftime_duration_minutes
      ?? 0,
    )
    const intervalDuration = Number(
      competitionSettings?.interval_between_matches_minutes ?? 10,
    )
    const matchInterval = halfDuration > 0
      ? halfDuration * 2 + halftimeDuration + intervalDuration
      : intervalDuration
    // Consulta las fechas reales para evitar colisiones con fechas vacías o pendientes.
    const { data: existingFixtureRows, error: existingFixturesError } = await supabase
      .from('fixtures')
      .select('date_number')
      .eq('tournament_id', tournament.id)
      .order('date_number', { ascending: false })
    if (existingFixturesError) return existingFixturesError.message
    const lastFixtureDate = Math.max(
      0,
      ...(existingFixtureRows ?? []).map((fixture) => Number(fixture.date_number) || 0),
    )
    const nextDate = lastFixtureDate + 1
    const generatedAt = new Date().toISOString()
    const fixtureRows = datePairings.map((_, index) => ({ tournament_id: tournament.id, date_number: nextDate + index, calendar_date: addWeeksToDate(tournament.start_date, index), recesses: [{ id: `recess-${nextDate + index}-1`, time: null }], generated_at: generatedAt }))
    const { data: fixtures, error: fixtureError } = await supabase.from('fixtures').insert(fixtureRows).select('id, date_number')
    if (fixtureError || !fixtures?.length) return fixtureError?.message || 'No se pudieron crear las fechas.'

    const fixtureByDate = new Map(fixtures.map((fixture) => [fixture.date_number, fixture.id]))
    const pairs = datePairings.flatMap((pairings, index) => pairings.map((pairing, pairingIndex) => ({
      fixture_id: fixtureByDate.get(nextDate + index),
      division_id: pairing.divisionId,
      fixture_order: pairingIndex,
      local_team_id: pairing.localTeamId,
      visitor_team_id: pairing.visitorTeamId,
      court_number: (pairingIndex % courtsCount) + 1,
      scheduled_time: addMinutesToTime(
        firstMatchTime,
        Math.floor(pairingIndex / courtsCount) * matchInterval,
      ),
    })))
    const { error: matchesError } = await supabase.from('matches').insert(pairs)
    if (matchesError) {
      await supabase.from('fixtures').delete().in('id', fixtures.map((fixture) => fixture.id))
      return matchesError.message
    }
    return null
  }

  function requestAddTeam(teamId: string, divisionId: string) {
    requestInviteTeam(teamId, divisionId)
  }

  function requestInviteTeam(teamId: string, divisionId: string) {
    const team = availableTeams.find((item) => item.id === teamId)
    const division = data.divisions.find((item) => item.id === divisionId)
    if (tournament.status !== 'published') return setMessage('El torneo debe estar publicado para enviar invitaciones.')
    if (!team || !division) return setMessage('Selecciona un equipo y una división válidos.')
    const pendingTeamAdds = pendingOperations.filter((operation) => (
      operation.kind === 'invite-team' || operation.kind === 'add-quick-team'
    )).length
    if (maxTeamsLimit && uniqueTeams.length + pendingTeamAdds >= maxTeamsLimit) {
      return setMessage(`El torneo ya alcanzó el máximo de ${maxTeamsLimit} equipos.`)
    }
    if (teams.some((item) => item.id === teamId && item.division_id === divisionId)) return setMessage('Este equipo ya forma parte de esta división.')
    if (tournamentInvitations.some((invitation) => invitation.team_id === teamId && invitation.division_id === divisionId && invitation.status === 'pending')) return setMessage('Este equipo ya tiene una invitación pendiente para esta división.')
    if (team.divisionNames?.length && !team.divisionNames.some((name) => normalizeDivisionName(name) === normalizeDivisionName(division.name))) {
      return setMessage(`La división ${division.name} no corresponde al equipo ${team.name}.`)
    }
    queueOperation({ title: 'Enviar invitación a equipo', kind: 'invite-team', payload: { teamId, divisionId }, changes: [{ label: 'Equipo invitado', before: 'Sin invitación', after: `${team.name} · ${division.name}`, beforeValue: null, afterValue: teamId }] })
  }

  function requestRemoveTeam(team: TournamentTeam) {
    queueOperation({ title: 'Retirar equipo del torneo', kind: 'remove-team', payload: { teamId: team.id, divisionId: team.division_id }, changes: [{ label: 'Equipo', before: `${team.name} · ${team.division_name}`, after: 'Retirado del torneo', beforeValue: team.id, afterValue: null }] })
  }

  function requestAddQuickTeam(values: { name: string; logoUrl: string; phone: string; divisionId: string }) {
    const division = data.divisions.find((item) => item.id === values.divisionId)
    if (!tournament.is_quick) return setMessage('Los equipos temporales solo están disponibles en torneos rápidos.')
    if (!division || !values.name.trim()) return setMessage('Completa el nombre y la división del equipo.')
    const normalizedName = normalizeDivisionName(values.name)
    const alreadyExists = uniqueTeams.some((team) => (
      !team.is_official
      && normalizeDivisionName(team.name) === normalizedName
      && team.division_id === values.divisionId
    ))
    const alreadyPending = pendingOperations.some((operation) => (
      operation.kind === 'add-quick-team'
      && normalizeDivisionName(operation.payload.name) === normalizedName
      && operation.payload.divisionId === values.divisionId
    ))
    if (alreadyExists || alreadyPending) {
      return setMessage('Ya existe un equipo temporal con ese nombre en esta división.')
    }
    const pendingTeamAdds = pendingOperations.filter((operation) => (
      operation.kind === 'invite-team' || operation.kind === 'add-quick-team'
    )).length
    if (maxTeamsLimit && uniqueTeams.length + pendingTeamAdds >= maxTeamsLimit) {
      return setMessage(`El torneo ya alcanzó el máximo de ${maxTeamsLimit} equipos.`)
    }
    queueOperation({ title: 'Agregar equipo temporal', kind: 'add-quick-team', payload: { name: values.name.trim(), logoUrl: values.logoUrl.trim(), phone: values.phone.trim(), divisionId: values.divisionId }, changes: [{ label: `Equipo temporal: ${values.name.trim()}`, before: 'No registrado', after: `${values.name.trim()} · ${division.name}`, beforeValue: null, afterValue: values.name.trim() }] })
  }

  async function requestAddQuickPlayer(teamId: string, values: { name: string; shirtNumber: string; position: string }) {
    if (!tournament.is_quick) return setMessage('Los jugadores temporales solo están disponibles en torneos rápidos.')
    if (!values.name.trim()) return setMessage('Escribe el nombre del jugador.')
    const team = teams.find((item) => item.id === teamId)
    if (!team) return setMessage('No se pudo identificar el equipo.')
    const operation: PendingOperation = { id: crypto.randomUUID(), title: 'Agregar jugador temporal', kind: 'add-quick-player', payload: { teamId, name: values.name.trim(), shirtNumber: values.shirtNumber.trim(), position: values.position.trim() }, changes: [{ label: 'Jugador temporal', before: 'No registrado', after: `${values.name.trim()} · ${team.name}`, beforeValue: null, afterValue: values.name.trim() }] }
    const error = await applyOperation(operation, currentUserId)
    if (error) return setMessage(error)
    window.dispatchEvent(new CustomEvent('athlonx-tournament-updated'))
  }

  async function requestAddExistingPlayer(teamId: string, playerId: string) {
    const player = availablePlayers.find((item) => item.id === playerId)
    const team = teams.find((item) => item.id === teamId)
    if (!player || !team) return setMessage('Selecciona un jugador y un equipo válidos.')
    const operation: PendingOperation = { id: crypto.randomUUID(), title: 'Agregar jugador registrado', kind: 'add-existing-player', payload: { teamId, playerId }, changes: [{ label: 'Jugador registrado', before: 'No inscrito', after: `${player.full_name} · ${team.name}`, beforeValue: null, afterValue: playerId }] }
    const error = await applyOperation(operation, currentUserId)
    if (error) return setMessage(error)
    window.dispatchEvent(new CustomEvent('athlonx-tournament-updated'))
  }

  function requestClaimGuestPlayer(guestPlayerId: string, guestPlayerName: string) {
    if (!officialPlayerId) return setMessage('Tu cuenta todavía no tiene un perfil oficial de jugador para reclamar este registro.')
    queueOperation({ title: 'Reclamar perfil temporal', kind: 'claim-guest-player', payload: { guestPlayerId, officialPlayerId }, changes: [{ label: 'Perfil', before: guestPlayerName, after: 'Vinculado a tu perfil oficial', beforeValue: guestPlayerId, afterValue: officialPlayerId }] })
  }

  async function applyOperation(operation: PendingOperation, userId: string): Promise<string | null> {
    if (!supabase || !tournament) return 'No se pudo identificar el torneo.'

    if (operation.kind === 'invite-team') {
      const { error } = await supabase.from('tournament_team_invitations').insert({ tournament_id: tournament.id, team_id: operation.payload.teamId, division_id: operation.payload.divisionId, invited_by: userId })
      return error?.message || null
    }

    if (operation.kind === 'add-team') {
      const { error } = await supabase.from('tournament_teams').insert({ tournament_id: tournament.id, team_id: operation.payload.teamId, division_id: operation.payload.divisionId })
      return error?.message || null
    }

    if (operation.kind === 'remove-team') {
      const { error } = await supabase.from('tournament_teams').delete().eq('tournament_id', tournament.id).eq('team_id', operation.payload.teamId).eq('division_id', operation.payload.divisionId)
      return error?.message || null
    }

    if (operation.kind === 'add-quick-team') {
      const { data: temporaryTeam, error: teamError } = await supabase.from('teams').insert({ name: operation.payload.name, logo_url: operation.payload.logoUrl || null, contact_phone: operation.payload.phone || null, country: tournament.country || 'Panama', city: tournament.location || null, discipline_id: tournament.discipline?.id || null, created_by: userId, is_public: true, is_official: false, temporary_tournament_id: tournament.id }).select('id').single()
      if (teamError || !temporaryTeam) return teamError?.message || 'No se pudo crear el equipo temporal.'
      const { error: linkError } = await supabase.from('tournament_teams').insert({ tournament_id: tournament.id, team_id: temporaryTeam.id, division_id: operation.payload.divisionId })
      if (linkError) await supabase.from('teams').delete().eq('id', temporaryTeam.id)
      return linkError?.message || null
    }

    if (operation.kind === 'add-quick-player') {
      const { data: temporaryPlayer, error: playerError } = await supabase.from('players').insert({ full_name: operation.payload.name, shirt_number: operation.payload.shirtNumber ? Number(operation.payload.shirtNumber) : null, position: operation.payload.position || null, created_by: userId, is_official: false, temporary_tournament_id: tournament.id }).select('id').single()
      if (playerError || !temporaryPlayer) return playerError?.message || 'No se pudo crear el jugador temporal.'
      const { error: linkError } = await supabase.from('team_players').insert({ team_id: operation.payload.teamId, player_id: temporaryPlayer.id })
      if (linkError) await supabase.from('players').delete().eq('id', temporaryPlayer.id)
      return linkError?.message || null
    }

    if (operation.kind === 'add-existing-player') {
      const { error } = await supabase.from('team_players').insert({ team_id: operation.payload.teamId, player_id: operation.payload.playerId })
      return error?.message || null
    }

    if (operation.kind === 'claim-guest-player') {
      const { error } = await supabase.rpc('claim_tournament_guest_player', { p_guest_player_id: operation.payload.guestPlayerId, p_official_player_id: operation.payload.officialPlayerId })
      return error?.message || null
    }

    if (operation.kind === 'update-fixture') {
      const dateChanges = JSON.parse(operation.payload.dateChanges || '[]') as FixtureDateChange[]
      const timeChanges = JSON.parse(operation.payload.timeChanges || '[]') as FixtureTimeChange[]
      const matchChanges = JSON.parse(operation.payload.matchChanges || '[]') as FixtureMatchChange[]
      const newMatches = JSON.parse(operation.payload.newMatches || '[]') as FixtureNewMatch[]
      const deletedMatchIds = JSON.parse(operation.payload.deletedMatchIds || '[]') as string[]
      for (const change of dateChanges) {
        const { error } = await supabase.from('fixtures').update({ calendar_date: change.calendarDate }).eq('id', change.fixtureId)
        if (error) return error.message
      }
      for (const change of timeChanges) {
        const { error } = await supabase.from('matches').update({ scheduled_time: change.scheduledTime }).eq('id', change.matchId)
        if (error) return error.message
      }
      for (const change of matchChanges) {
        const { error } = await supabase.from('matches').update({ local_team_id: change.localTeamId, visitor_team_id: change.visitorTeamId }).eq('id', change.matchId)
        if (error) return error.message
      }
      if (deletedMatchIds.length) {
        const { error } = await supabase.from('matches').delete().in('id', deletedMatchIds)
        if (error) return error.message
      }
      if (newMatches.length) {
        const { error } = await supabase.from('matches').insert(newMatches.map((match) => ({ fixture_id: match.fixtureId, division_id: match.divisionId, local_team_id: match.localTeamId, visitor_team_id: match.visitorTeamId, scheduled_time: match.scheduledTime })))
        if (error) return error.message
      }
      return null
    }

    return performGenerateFixture(operation)
  }

  async function confirmOperations(password: string) {
    if (savingOperations || !supabase || !pendingOperations.length || !tournament) return

    setSavingOperations(true)
    const operations = pendingOperations
    const pendingTeamAdds = operations.filter((operation) => (
      operation.kind === 'invite-team' || operation.kind === 'add-quick-team'
    )).length
    try {
      if (maxTeamsLimit && uniqueTeams.length + pendingTeamAdds > maxTeamsLimit) {
        setMessage(`No se pueden guardar los cambios: el torneo permite máximo ${maxTeamsLimit} equipos.`)
        return
      }
      let remainingOperations = [...operations]
      const { data: userData } = await supabase.auth.getUser()
      if (!userData.user?.email) {
        setMessage('No se pudo identificar el correo de la cuenta.')
        return
      }
      const { error: reauthError } = await supabase.auth.signInWithPassword({ email: userData.user.email, password })
      if (reauthError) {
        setMessage('La contraseña no es correcta. No se guardaron cambios.')
        return
      }

      for (const operation of operations) {
        const operationError = await applyOperation(operation, userData.user.id)
        if (operationError) {
          setPendingOperations(remainingOperations)
          setMessage(`No se pudo guardar "${operation.title}": ${operationError}`)
          return
        }

        const { error: auditError } = await supabase.rpc('record_tournament_edit', {
          p_tournament_id: tournament.id,
          p_changes: Object.fromEntries(operation.changes.map((change, index) => [`${operation.kind}_${index}`, { before: change.before, after: change.after }])),
        })
        if (auditError) {
          setPendingOperations(remainingOperations.slice(1))
          setMessage(auditError.message)
          return
        }
        remainingOperations = remainingOperations.slice(1)
        setPendingOperations(remainingOperations)
      }

      setPendingOperations([])
      setShowOperationSave(false)
      setDirtySection(null)
      setMessage(`${operations.length} cambio${operations.length === 1 ? '' : 's'} guardado${operations.length === 1 ? '' : 's'} correctamente.`)
      await loadTournament()
    } finally {
      setSavingOperations(false)
    }
  }

  async function requestPlayerNumber(teamId: string, playerId: string, playerName: string, currentNumber: number | null, requestedNumber: number) {
    if (!supabase) return
    if (!Number.isInteger(requestedNumber) || requestedNumber < 0 || requestedNumber > 99) return setMessage('El número debe ser un entero entre 0 y 99.')
    const { error: requestError } = await supabase.rpc('create_player_number_change_request', { p_team_id: teamId, p_player_id: playerId, p_requested_number: requestedNumber, p_league_name: tournament.name, p_tournament_id: tournament.id })
    if (requestError) return setMessage(requestError.message)
    setNumberRequest(null)
    setMessage(`Solicitud enviada para cambiar el número de ${playerName}.`)
  }

  const sport = sportOf(tournament.discipline?.code)
  const isKnockoutFormat = isFootballEightKnockout || isBasketball
  const finishedMatches = matches.filter((match) => match.status === 'finished').length
  const liveMatches = matches.filter((match) => match.status === 'live').length
  const activeMatchEvents = matchEvents.filter((event) => !event.is_corrected)
  const scoringTotal = sport === 'baloncesto'
    ? activeMatchEvents.reduce((total, event) => total + (event.points || 0), 0)
    : activeMatchEvents.filter((event) => (sport === 'rugby' ? ['try'] : ['goal', 'penalty_kick']).includes(event.event_type)).length
  const divisionCount = data.divisions?.length ?? 0
  const stats = [
    { label: 'Equipos', value: String(uniqueTeams.length), detail: maxTeamsLimit ? `de ${maxTeamsLimit} cupos` : `${divisionCount} división${divisionCount === 1 ? '' : 'es'}` },
    isKnockoutFormat
      ? { label: 'Formato', value: 'Llave', detail: 'eliminación directa' }
      : { label: 'Fechas', value: String(dates.length), detail: dates.length ? `${divisionCount} división${divisionCount === 1 ? '' : 'es'}` : 'sin fixture' },
    { label: 'Partidos', value: matches.length ? `${finishedMatches} de ${matches.length}` : '0', detail: liveMatches ? `${liveMatches} en vivo` : 'jugados' },
    { label: sport === 'rugby' ? 'Tries' : sport === 'futbol' ? 'Goles' : 'Puntos', value: String(scoringTotal), detail: finishedMatches ? `${(scoringTotal / finishedMatches).toLocaleString('es-PA', { maximumFractionDigits: 1 })} por partido` : 'registrados' },
  ]
  // Rugby se juega todos contra todos: no muestra llaves. Fútbol y baloncesto sí.
  const showBracketTab = showKnockout && sport !== 'rugby'
  const tabs = ([
    ['resumen', 'Resumen'],
    ['tablas', isBasketball ? 'Clasificación' : 'Tablas'],
    ['llaves', 'Llaves'],
    ['equipos', 'Equipos y plantillas'],
    ['convocatorias', 'Convocatorias'],
    ['fixtures', isBasketball ? 'Cronograma' : 'Fixtures'],
    ['generador', 'Generador'],
    ['partidos', 'Partidos'],
    ['general', 'Información'],
    ['historial', 'Historial'],
  ] as const)
    .filter(([value]) => (
      (value !== 'generador' || (canManage && editMode))
      && (value !== 'tablas' || (!isBasketball && !isFootballEightKnockout))
      && (value !== 'llaves' || showBracketTab)
      && (value !== 'convocatorias' || !tournament.is_quick)
      && (value !== 'fixtures' || (!isBasketball && showFixtureSections))
    ))
    .map(([value, label]) => ({ value, label }))
  const operationItems: SaveBarItem[] = pendingOperations.map((operation) => ({
    id: operation.id,
    label: operation.title,
    detail: operation.changes.map((change) => change.after).join(' · '),
    onRemove: () => setPendingOperations((current) => current.filter((item) => item.id !== operation.id)),
  }))
  const generalItems: SaveBarItem[] = Object.entries(pendingChanges ?? {}).map(([key, change]) => ({ id: key, label: change.label, detail: `${change.before} → ${change.after}` }))
  const legacyPanel = 'rounded-[20px] border border-[var(--ax-line)] bg-[var(--ax-surface)] p-4 sm:p-6'

  function exitEditMode() {
    if (pendingOperations.length || dirtySection || pendingChanges) return setMessage('Guarda o descarta los cambios antes de salir del modo edición.')
    setEditMode(false)
    setMessage('')
    if (section === 'generador') setSection('resumen')
  }

  return <main className="min-h-screen px-4 py-6 sm:px-6 lg:ml-64 lg:px-10"><div className="mx-auto max-w-6xl space-y-5">
    <div className="ax-v2 space-y-5">
      <button type="button" onClick={() => router.back()} className="inline-flex cursor-pointer items-center gap-2 rounded-lg px-1 text-sm font-semibold text-[var(--ax-muted)] transition-colors hover:text-[var(--ax-text)]"><ArrowLeft size={17} aria-hidden="true" />Volver</button>
      <TournamentHero
        name={tournament.name}
        sport={sport}
        bannerUrl={tournament.cover_url}
        photoUrl={tournament.logo_url}
        code={tournament.athlonx_code}
        badges={<>
          <StatusBadge status={tournament.status} />
          {tournament.modality && <Badge tone="success" dot={false}>{tournament.modality.name}</Badge>}
          {tournament.is_quick ? <Badge tone="warning">Torneo rápido</Badge> : <Badge>Oficial</Badge>}
          {tournament.season && <Badge>Temporada {tournament.season}</Badge>}
        </>}
        meta={defaultMeta(formatDateRange(tournament.start_date, tournament.end_date), [tournament.location, tournament.country].filter(Boolean).join(', '), tournament.organization?.name || tournament.organizer_team?.name)}
        actions={canManage && (editMode
          ? <><Badge tone="warning">Modo edición</Badge><Button variant="ghost" icon={X} onClick={exitEditMode}>Salir de edición</Button></>
          : <Button variant="primary" icon={Pencil} onClick={() => { setEditMode(true); setMessage('') }}>Editar torneo</Button>)}
      />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">{stats.map((stat) => <StatTile key={stat.label} {...stat} />)}</div>
      <TournamentTabs tabs={tabs} active={section} onChange={(value) => requestSection(value)} />
      {pendingSection && <Notice tone="warning" icon={CircleAlert} action={<div className="flex shrink-0 gap-2"><Button size="sm" variant="ghost" onClick={() => setPendingSection(null)}>Seguir editando</Button><Button size="sm" variant="danger" onClick={discardUnsavedChanges}>Descartar</Button><Button size="sm" variant="primary" onClick={saveBeforeNavigate}>Guardar</Button></div>}>Tienes cambios sin guardar en esta sección. Guárdalos o descártalos antes de cambiar de pestaña.</Notice>}
      {message && !pendingChanges && !showOperationSave && <Notice tone={/no se|no es|no puede|no hay|error|debe|necesita|máximo|completa|selecciona|guarda o descarta/i.test(message) ? 'warning' : 'success'} icon={/no se|no es|no puede|error/i.test(message) ? CircleAlert : Check}>{message}</Notice>}
    </div>


    {section === 'resumen' && <SummarySection
      tournament={tournament}
      divisions={data.divisions ?? []}
      teams={teams}
      matches={matches}
      events={matchEvents}
      corrections={matchEventCorrections}
      rosters={rosters}
      onOpenFixtures={() => requestSection(canManage ? 'generador' : isFootballEightKnockout ? 'llaves' : 'fixtures')}
      directKnockout={isFootballEightKnockout}
      canManage={canManage && editMode}
    />}

    {section === 'tablas' && !isBasketball && <StandingsSection
      tournament={tournament}
      teams={teams}
      matches={matches.filter((match) => (stageByFixture[match.fixture_id] || 'league') === 'league')}
      playoffMatches={matches.filter((match) => ['semifinal', 'final'].includes(stageByFixture[match.fixture_id] || '')).map((match) => ({ ...match, stage: stageByFixture[match.fixture_id] }))}
      zoneSize={sport === 'rugby' ? (leagueSettings?.format === 'league_playoffs' ? leagueSettings.playoffTeams : 0) : undefined}
    />}

    {section === 'llaves' && showBracketTab && <TournamentKnockoutBracket
      tournamentId={tournament.id}
      teams={teams}
      matches={matches}
      events={matchEvents}
      canManage={canManage && editMode}
      footballEight={isFootballEightKnockout}
      discipline={tournament.discipline?.code}
      tournamentName={tournament.name}
    />}

    {section === 'equipos' && <div className={legacyPanel}>{tournament.is_quick
      ? <QuickTournamentTeamsSection
        teams={teams}
        rosters={rosters}
        divisions={data.divisions ?? []}
        availableTeams={availableTeams.filter((team) => (
          (!isBasketball || team.discipline_id === tournament.discipline?.id) &&
          !teams.some((current) => (
            teamIdentityKey(current) === teamIdentityKey(team)
          ))
        ))}
        availablePlayers={availablePlayers}
        modality={tournament.modality}
        officialPlayerId={officialPlayerId}
        maxTeams={maxTeamsLimit}
        maxRoster={isBasketball ? basketball.maxRoster : undefined}
        canManage={canManage}
        editMode={editMode}
        currentUserId={currentUserId}
        onAddTeam={requestAddTeam}
        onAddQuickTeam={requestAddQuickTeam}
        onRemoveTeam={requestRemoveTeam}
        onAddQuickPlayer={requestAddQuickPlayer}
        onAddExistingPlayer={requestAddExistingPlayer}
        onClaimGuestPlayer={requestClaimGuestPlayer}
        onNumberRequest={(request) => setNumberRequest(request)}
      />
      : <TournamentTeamsSection
        teams={teams}
        allDivisions={data.divisions ?? []}
        availableTeams={availableTeams.filter((team) => (
          (!isBasketball || team.discipline_id === tournament.discipline?.id) &&
          !teams.some((current) => (
            teamIdentityKey(current) === teamIdentityKey(team)
          ))
        ))}
        fixtureDates={fixtureDates}
        callups={fixtureCallups}
        callupPlayers={fixtureCallupPlayers}
        rosters={rosters}
        canManage={canManage}
        editMode={editMode}
        onAddTeam={requestAddTeam}
        onRemoveTeam={requestRemoveTeam}
        renderTeamDetails={(team, teamRoster) => (
          <TeamFixtureCallupDates
            team={team}
            fixtureDates={fixtureDates}
            callups={fixtureCallups}
            callupPlayers={fixtureCallupPlayers}
            rosters={teamRoster}
            canManage={canManage}
          />
        )}
      />}</div>}

    {section === 'convocatorias' && !tournament.is_quick
      && <div className={legacyPanel}><TournamentCallupsPanel
        tournamentId={tournament.id}
        divisions={data.divisions ?? []}
        teams={teams}
        matches={matches}
        rosters={rosters}
        isOwner={canManage}
        initialMatchId={searchParams.get('matchId') || undefined}
        initialTeamId={searchParams.get('teamId') || undefined}
      /></div>}

    {section === 'fixtures' && showFixtureSections && !isBasketball && <div className={legacyPanel}><FixtureListSection
      tournament={tournament}
      teams={teams}
      dates={dates}
      matches={matches}
    /></div>}

    {section === 'generador' && canManage
      && <TournamentFixtureGenerator
        tournamentId={tournament.id}
        tournamentName={tournament.name}
        tournamentStatus={tournament.status}
        competitionFormat={competitionFormat}
        footballEight={isFootballEightKnockout}
        discipline={tournament.discipline?.code}
        divisions={data.divisions ?? []}
        teams={teams}
        matches={matches}
        events={matchEvents}
        stageByFixture={stageByFixture}
        leagueSettings={leagueSettings ?? { format: 'round_robin', legs: 1, playoffTeams: 4, courts: 1, halfMinutes: 7, halftimeMinutes: 2, intervalMinutes: 10 }}
        adjustments={Object.fromEntries(standingAdjustments.map((item) => [item.team_id, item.points_adjustment]))}
        startDate={tournament.start_date}
        canManage={canManage}
        onQueueSchedule={requestScheduleFixture}
        onOpenCalendar={() => requestSection(isKnockoutFormat ? (isBasketball ? 'fixtures' : 'llaves') : 'fixtures')}
      />}

    {section === 'partidos' && <MatchesSection
      matches={matches}
      dates={dates}
      events={matchEvents}
      corrections={matchEventCorrections}
      rosters={rosters}
      onOpenFixtures={() => requestSection(canManage ? 'generador' : 'fixtures')}
      canManage={canManage && editMode}
    />}

    {section === 'general' && <div className={legacyPanel}><GeneralInfoSection
      tournament={tournament}
      divisions={data.divisions ?? []}
      disciplines={disciplines}
      modalities={modalities}
      pointRules={pointRules}
      competition={{ courts: leagueSettings?.courts ?? 1, intervalMinutes: leagueSettings?.intervalMinutes ?? 10, format: leagueSettings?.format ?? '', legs: leagueSettings?.legs ?? 1, playoffTeams: leagueSettings?.playoffTeams ?? 0, maxTeams: maxTeamsLimit, maxRoster: maxRosterLimit }}
      playersOnField={modalityRule?.players_on_field ?? null}
      canManage={canManage}
      editMode={editMode && canManage}
      onRequestSave={requestSave}
      onDirtyChange={(dirty) => setDirtySection(dirty ? 'general' : null)}
      onCancel={() => {
        setEditMode(false)
        setDirtySection(null)
        setMessage('')
      }}
      onEdit={() => {
        if (canManage) setEditMode(true)
      }}
    /></div>}

    {section === 'historial' && <EditHistorySection history={history} />}

    {pendingChanges && Object.keys(pendingChanges).length > 0 && <div className="ax-v2"><SaveBar key="general" initiallyConfirming items={generalItems} error={message} onDiscard={() => { setPendingChanges(null); setPendingDivisionNames(null); setMessage('') }} onConfirm={confirmSave} /></div>}
    {!pendingChanges && pendingOperations.length > 0 && <div className="ax-v2"><SaveBar key={`operations-${showOperationSave}`} initiallyConfirming={showOperationSave} items={operationItems} error={showOperationSave ? message : ''} saving={savingOperations} onDiscard={() => { setPendingOperations([]); setShowOperationSave(false); setMessage('') }} onConfirm={(password) => { setShowOperationSave(true); return confirmOperations(password) }} /></div>}
  </div>{numberRequest && <PlayerNumberRequestModal request={numberRequest} onCancel={() => setNumberRequest(null)} onSubmit={(requestedNumber) => void requestPlayerNumber(numberRequest.teamId, numberRequest.playerId, numberRequest.playerName, numberRequest.currentNumber, requestedNumber)} />}</main>
}
