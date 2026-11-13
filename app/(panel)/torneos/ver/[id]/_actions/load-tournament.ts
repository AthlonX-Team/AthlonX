import { basketball } from '../../../../../../lib/basketball'
import { isLeagueFormat } from '../../../../../../lib/league'
import { supabase } from '../../../../../../lib/supabase'
import { normalizeDivisionName } from '../_lib/tournament-utils'
import { Discipline, EditHistory, Match, Modality, ModalityRule, PlayerSummary, StandingAdjustment, TournamentInvitation, TournamentPayload } from '../_lib/types'
import { applyCompetitionSettings } from './load-tournament-settings'
import type { useTournamentState } from '../_hooks/use-tournament-state'
import { loadAvailableTeams } from './load-tournament-teams'
import { loadTournamentDetails } from './load-tournament-details'

// Carga del torneo: recupera los datos públicos, la configuración y las listas de equipos y partidos.
export function createLoadTournament(estado: ReturnType<typeof useTournamentState>) {
  const {
    params,
    data,
    setData,
    setHistory,
    setStandingAdjustments,
    setOwnerId,
    setAvailableDisciplines,
    setAvailableModalities,
    setAvailablePlayers,
    setModalityRule,
    setOfficialPlayerId,
    setEditMode,
    setCurrentUserId,
    setLoading,
    loadedRef,
    matchIdsRef,
    error,
    setError,
    message,
    setTournamentInvitations,
    setMaxTeamsLimit,
    setMaxRosterLimit,
    setCompetitionFormat,
    setPointRules,
    setStoredFixtureDates,
    setStageByFixture,
    setLeagueSettings,
  } = estado
  async function loadTournament() {
    if (!supabase || !params.id) {
      setError('No se pudo identificar el torneo.')
      setLoading(false)
      return
    }
    if (!loadedRef.current) setLoading(true)
    const [
      { data: response, error: tournamentError },
      { data: historyRows },
      { data: ownerRow },
      { data: userData },
      { data: disciplineRows },
      { data: modalityRows },
      { data: teamRows },
      { data: teamDivisionRows },
      { data: playerRows },
      { data: adjustmentRows },
      { data: fixtureRows },
    ] = await Promise.all([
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
    const { data: tournamentTeamMetadata } = tournamentTeamIds.length ? await supabase.from('teams').select('id, is_official, contact_phone').in('id', tournamentTeamIds) : { data: [] }
    const teamMetadataById = new Map(
      (tournamentTeamMetadata ?? []).map((team) => [
        team.id,
        {
          is_official: team.is_official,
          contact_phone: team.contact_phone,
        },
      ])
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
      .select(
        'competition_format, max_teams, max_roster_size, round_robin_legs, qualifying_teams_per_group, courts_count, half_duration_minutes, halftime_duration_minutes, interval_between_matches_minutes, points_for_win, points_for_draw, points_for_loss'
      )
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
            'id, court_number, period, elapsed_seconds, first_half_seconds, ' +
              'second_half_seconds, started_at, is_paused, ' +
              'shootout_local_score, shootout_visitor_score, ' +
              'match_phase, overtime_minutes, overtime_started_at, basketball_version'
          )
          .in('id', matchIds)
      : { data: [] }
    const courtByMatch = new Map((courtRows ?? []).map((row) => [row.id, row.court_number]))
    normalizedPayload.matches = normalizedPayload.matches.map((match) => ({
      ...match,
      ...(courtRows ?? []).find((row) => row.id === match.id),
      court_number: courtByMatch.get(match.id) ?? null,
    })) as Match[]
    setData(normalizedPayload)
    loadedRef.current = true
    applyCompetitionSettings(estado, competitionSettings, normalizedPayload, fixtureRows)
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
    const { data: invitationRows } = await supabase
      .from('tournament_team_invitations')
      .select('id, team_id, division_id, status, created_at, responded_at')
      .eq('tournament_id', params.id)
      .order('created_at', { ascending: false })
    setTournamentInvitations((invitationRows ?? []) as TournamentInvitation[])

    await loadAvailableTeams(estado, teamRows, teamDivisionRows)
    if (ownerRow?.created_by === userData.user?.id) setEditMode(new URLSearchParams(window.location.search).get('editar') === '1')
    if (normalizedPayload.tournament) await loadTournamentDetails(estado, payload, normalizedPayload, teamDivisionRows, ownerRow, userData)
    if (!normalizedPayload.tournament) setError('Este torneo no está disponible.')
    setLoading(false)
  }

  return { loadTournament }
}
