'use client'

import { AccountContext } from '../../../../../lib/account-contexts/types'
import { supabase } from '../../../../../lib/supabase'
import { loadOrganizationScope } from '../../../../../lib/organization-hierarchy'
import { Discipline, Modality, Tournament } from '../../_hooks/use-page-state'
import type { usePageState } from '../../_hooks/use-page-state'

export function createPagePart1(ctx: ReturnType<typeof usePageState>) {
  const {
    tournaments,
    setTournaments,
    disciplines,
    setDisciplines,
    modalities,
    setModalities,
    status,
    currentUserId,
    setCurrentUserId,
    organizationId,
    sourceTeamId,
    activeContext,
    setLoading,
    error,
    setError,
    setVisibleTournamentIds,
    visibleCount,
    filteredTournaments,
  } = ctx

  async function loadEvents(userId?: string, context?: AccountContext | null) {
    if (!supabase) {
      setError('Supabase no está configurado.')
      setLoading(false)
      return
    }
    setLoading(true)
    const user = userId ? { id: userId } : (await supabase.auth.getUser()).data.user
    if (!user) {
      setError('Debes iniciar sesión para ver los eventos.')
      setLoading(false)
      return
    }
    const [{ data: rows, error: tournamentError }, { data: disciplineRows }, { data: modalityRows }, { data: organizations }, { data: teams }] = await Promise.all([
      supabase
        .from('tournaments')
        .select(
          'id, name, slug, athlonx_code, status, is_quick, season, cover_url, discipline_id, modality_id, created_by, country, location, start_date, end_date, created_at, organization_id, organizer_team_id'
        )
        .order('created_at', { ascending: false }),
      supabase.from('disciplines').select('id, name, code').eq('is_active', true).order('name'),
      supabase.from('sport_modalities').select('id, name, code, discipline_id').eq('is_active', true).order('name'),
      supabase.from('organizations').select('id, name'),
      supabase.from('teams').select('id, name').eq('is_official', true),
    ])
    if (tournamentError) setError(tournamentError.message)
    const organizationMap = new Map((organizations ?? []).map((item) => [item.id, item.name]))
    const teamMap = new Map((teams ?? []).map((item) => [item.id, item.name]))
    const mappedTournaments = (rows ?? []).map((row) => ({
      ...row,
      organizationName: organizationMap.get(row.organization_id) ?? null,
      teamName: teamMap.get(row.organizer_team_id) ?? null,
    })) as Tournament[]
    setTournaments(mappedTournaments)
    if (context?.contextType === 'organization' && context.organizationId) {
      const scope = await loadOrganizationScope(context.organizationId)
      if (scope.error) {
        setError(scope.error.message)
        setVisibleTournamentIds([])
        setLoading(false)
        return
      }
      const { data: organizationTeams } = await supabase.from('teams').select('id').in('organization_id', scope.ids).eq('is_official', true)
      const organizationTeamIds = (organizationTeams ?? []).map((team) => team.id)
      const { data: participatedRows } = organizationTeamIds.length ? await supabase.from('tournament_teams').select('tournament_id').in('team_id', organizationTeamIds) : { data: [] }
      const participatedIds = (participatedRows ?? []).map((item) => item.tournament_id)
      setVisibleTournamentIds(
        mappedTournaments.filter((tournament) => scope.ids.includes(tournament.organization_id || '') || participatedIds.includes(tournament.id)).map((tournament) => tournament.id)
      )
    } else {
      setVisibleTournamentIds(null)
    }
    setDisciplines((disciplineRows ?? []) as Discipline[])
    setModalities((modalityRows ?? []) as Modality[])
    setCurrentUserId(user.id)
    setLoading(false)
  }
  // Reautentica con la contraseña antes de borrar, porque no se puede deshacer. Devuelve el error a mostrar en la fila.
  async function deleteDraft(tournament: Tournament, password: string) {
    if (!supabase || tournament.status !== 'draft' || tournament.created_by !== currentUserId) return 'No puedes eliminar este borrador.'
    const { data: userData } = await supabase.auth.getUser()
    if (!userData.user?.email) return 'No se pudo identificar el correo de la cuenta.'
    const { error: reauthError } = await supabase.auth.signInWithPassword({ email: userData.user.email, password })
    if (reauthError) return 'La contraseña no es correcta. El borrador no se eliminó.'
    const { error: deleteError } = await supabase.from('tournaments').delete().eq('id', tournament.id).eq('created_by', userData.user.id).eq('status', 'draft')
    if (deleteError) return deleteError.message
    await loadEvents(userData.user.id, activeContext)
    return null
  }
  const nonDraftTournaments = filteredTournaments.filter((tournament) => tournament.status !== 'draft')
  const statusTournaments = status === 'all' ? nonDraftTournaments : nonDraftTournaments.filter((tournament) => tournament.status === status)
  const shownTournaments = statusTournaments.slice(0, visibleCount)
  const draftTournaments = filteredTournaments.filter(
    (tournament) => tournament.status === 'draft' && tournament.created_by === currentUserId && (activeContext?.contextType !== 'organization' || tournament.organization_id === organizationId)
  )
  // La cuenta personal (atleta o entrenador) ve todos los torneos, pero no crea torneos.
  const isPersonaView = activeContext?.contextType === 'personal' || (activeContext?.contextType === 'team' && (activeContext.role === 'atleta' || activeContext.role === 'entrenador'))
  const canCreate = !isPersonaView && Boolean(organizationId || sourceTeamId)
  const isOrganization = activeContext?.contextType === 'organization'
  const labelFor = (tournament: Tournament) => modalities.find((item) => item.id === tournament.modality_id)?.name || disciplines.find((item) => item.id === tournament.discipline_id)?.name
  const canEdit = (tournament: Tournament) => tournament.created_by === currentUserId && (!isOrganization || tournament.organization_id === organizationId)

  return {
    loadEvents,
    deleteDraft,
    nonDraftTournaments,
    statusTournaments,
    shownTournaments,
    draftTournaments,
    isPersonaView,
    canCreate,
    isOrganization,
    labelFor,
    canEdit,
  }
}
