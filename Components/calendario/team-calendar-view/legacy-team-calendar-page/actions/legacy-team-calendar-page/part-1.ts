import { loadAccountContexts } from '../../../../../../lib/account-contexts';
import { loadManagedTeams } from '../../../../../../lib/team-access';
import { supabase } from '../../../../../../lib/supabase';
import { CalendarEvent, CalendarScope, Discipline, EventSourceType, OrganizationSource } from '../../../types';
import { dateEnd, dateStart, organizationCalendarEventSelect, teamCalendarEventSelect } from '../../../utils';
import type { useLegacyteamcalendarpageState } from '../../_hooks/use-legacy-team-calendar-page-state';

export function createLegacyteamcalendarpagePart1(ctx: ReturnType<typeof useLegacyteamcalendarpageState>) {
  const { setTeams, setOrganizations, disciplines, setDisciplines, setTeamDivisions, setEvents, setSelectedTeamId, setSelectedOrganizationId, setSourceFilter, setCalendarScope, setLoading, error, setError } = ctx

  async function loadCalendar() {
      if (!supabase) {
        setError('Supabase no está configurado.')
        setLoading(false)
        return
      }
  
      setLoading(true)
      const { data: userData } = await supabase.auth.getUser()
      if (!userData.user) {
        setError('Debes iniciar sesión para ver tu calendario.')
        setLoading(false)
        return
      }
  
      const [managedTeams, accountContexts] = await Promise.all([
        loadManagedTeams(userData.user.id),
        loadAccountContexts(userData.user.id),
      ])
      const teamIds = managedTeams.map((team) => team.id)
      const organizationContexts = accountContexts.filter((context) => context.contextType === 'organization' && context.organizationId)
      const organizationIds = Array.from(new Set(organizationContexts.map((context) => context.organizationId as string)))
      const [teamEventsResult, organizationEventsResult, disciplinesResult, tournamentsResult, tournamentTeamsResult, divisionsResult] = await Promise.all([
        teamIds.length
          ? supabase.from('team_calendar_events').select(teamCalendarEventSelect).in('team_id', teamIds).order('starts_at', { ascending: true })
          : Promise.resolve({ data: [], error: null }),
        organizationIds.length
          ? supabase.from('organization_calendar_events').select(organizationCalendarEventSelect).in('organization_id', organizationIds).order('starts_at', { ascending: true })
          : Promise.resolve({ data: [], error: null }),
        supabase.from('disciplines').select('id, name, code').eq('is_active', true),
        supabase.from('tournaments').select('id, name, status, start_date, end_date, discipline_id, organization_id, organizer_team_id, created_by').neq('status', 'draft'),
        teamIds.length
          ? supabase.from('tournament_teams').select('tournament_id, team_id').in('team_id', teamIds)
          : Promise.resolve({ data: [], error: null }),
        teamIds.length
          ? supabase.from('team_division_catalog').select('id, team_id, name, athlonx_code').in('team_id', teamIds).order('name')
          : Promise.resolve({ data: [], error: null }),
      ])
  
      if (teamEventsResult.error) {
        setError(teamEventsResult.error.message)
        setLoading(false)
        return
      }
  
      const teamById = new Map(managedTeams.map((team) => [team.id, team]))
      const divisionById = new Map((divisionsResult.data ?? []).map((division) => [division.id, division]))
      const organizationById = new Map<string, OrganizationSource>()
      organizationContexts.forEach((context) => {
        if (!context.organizationId) return
        const existing = organizationById.get(context.organizationId)
        organizationById.set(context.organizationId, {
          id: context.organizationId,
          name: context.name,
          canManage: Boolean(existing?.canManage || context.role === 'directivo'),
        })
      })
      const disciplineRows = (disciplinesResult.data ?? []) as Discipline[]
      const disciplineById = new Map(disciplineRows.map((discipline) => [discipline.id, discipline]))
      const tournamentTeamIds = new Set((tournamentTeamsResult.data ?? []).map((item) => item.tournament_id))
      const mappedTeamEvents = (teamEventsResult.data ?? []).map((event) => {
        const team = teamById.get(event.team_id)
        return {
          ...event,
          organization_id: null,
          source_type: 'team' as const,
          source_name: team?.name || 'Equipo',
          source_id: event.team_id,
          division_id: event.division_id || null,
          division_name: event.division_id ? divisionById.get(event.division_id)?.name || null : null,
          discipline_id: team?.disciplineId || null,
          discipline_name: team?.discipline || null,
          editable: Boolean(team && ['owner', 'directivo', 'entrenador', 'staff'].includes(team.role)),
        }
      })
      const mappedOrganizationEvents = (organizationEventsResult.data ?? []).map((event) => {
        const organization = organizationById.get(event.organization_id)
        const discipline = event.discipline_id ? disciplineById.get(event.discipline_id) : null
        return {
          ...event,
          team_id: null,
          source_type: 'organization' as const,
          source_name: organization?.name || 'Organización',
          source_id: event.organization_id,
          division_id: null,
          division_name: null,
          discipline_name: discipline?.name || null,
          editable: Boolean(organization?.canManage),
        }
      })
      const mappedTournamentEvents = (tournamentsResult.data ?? [])
        .filter((tournament) => {
          return Boolean(
            (tournament.organization_id && organizationById.has(tournament.organization_id))
            || (tournament.organizer_team_id && teamById.has(tournament.organizer_team_id))
            || tournamentTeamIds.has(tournament.id),
          )
        })
        .filter((tournament) => Boolean(tournament.start_date))
        .map((tournament) => {
          const team = tournament.organizer_team_id ? teamById.get(tournament.organizer_team_id) : null
          const organization = tournament.organization_id ? organizationById.get(tournament.organization_id) : null
          const discipline = tournament.discipline_id ? disciplineById.get(tournament.discipline_id) : null
          const sourceType: EventSourceType = organization ? 'organization' : 'team'
          const sourceId = organization?.id || team?.id || ''
          return {
            id: `tournament:${tournament.id}`,
            team_id: sourceType === 'team' ? team?.id || null : null,
            organization_id: sourceType === 'organization' ? organization?.id || null : null,
            created_by: tournament.created_by,
            event_type: 'match' as const,
            title: tournament.name,
            description: 'Torneo registrado en AthlonX.',
            location: null,
            starts_at: dateStart(tournament.start_date),
            ends_at: dateEnd(tournament.end_date || tournament.start_date),
            all_day: true,
            created_at: dateStart(tournament.start_date),
            updated_at: dateStart(tournament.start_date),
            source_type: sourceType,
            source_name: organization?.name || team?.name || 'Torneo',
            source_id: sourceId,
            division_id: null,
            division_name: null,
            discipline_id: tournament.discipline_id || null,
            discipline_name: discipline?.name || null,
            editable: false,
          }
        })
  
      setTeams(managedTeams)
      setOrganizations(Array.from(organizationById.values()).sort((left, right) => left.name.localeCompare(right.name)))
      setDisciplines(disciplineRows)
      setTeamDivisions((divisionsResult.data ?? []) as Array<{ id: string; team_id: string; name: string; athlonx_code: string | null }>)
      const storedContextId = window.localStorage.getItem('athlonx-active-context-id')
      const activeContext = accountContexts.find((context) => context.id === storedContextId && context.contextType !== 'personal')
        || accountContexts.find((context) => context.contextType !== 'personal')
      const storedTeamId = window.localStorage.getItem('athlonx-active-team-id')
      const storedTeam = managedTeams.find((team) => team.id === storedTeamId)
      const defaultTeam = storedTeam || managedTeams.find((team) => ['owner', 'directivo', 'entrenador', 'staff'].includes(team.role))
      setSelectedTeamId(defaultTeam?.id || '')
      setSelectedOrganizationId(organizationContexts.find((context) => context.organizationId)?.organizationId || '')
      const isTeamAccount = userData.user.user_metadata?.account_type === 'equipo'
      const nextScope: CalendarScope = activeContext?.contextType === 'team' && activeContext.teamId
        ? { type: 'team', id: activeContext.teamId, name: activeContext.name }
        : activeContext?.contextType === 'organization' && activeContext.organizationId
          ? { type: 'organization', id: activeContext.organizationId, name: activeContext.name }
          : isTeamAccount && defaultTeam
            ? { type: 'team', id: defaultTeam.id, name: defaultTeam.name }
            : { type: 'global', id: null, name: 'Todas mis entidades' }
      setCalendarScope(nextScope)
      setSourceFilter(nextScope.type === 'global' ? 'all' : `${nextScope.type}:${nextScope.id}`)
      if (nextScope.type === 'team') setSelectedTeamId(nextScope.id || '')
      if (nextScope.type === 'organization') setSelectedOrganizationId(nextScope.id || '')
      setEvents([
        ...mappedTeamEvents,
        ...mappedOrganizationEvents,
        ...mappedTournamentEvents,
      ].sort((left, right) => new Date(left.starts_at).getTime() - new Date(right.starts_at).getTime()) as CalendarEvent[])
      setError('')
      setLoading(false)
    }

  return {
    loadCalendar,
  }
}
