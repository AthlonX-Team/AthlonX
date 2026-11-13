import type { Discipline, EventSourceType, OrganizationSource } from '../../../types'
import { dateEnd, dateStart } from '../../../utils'

type TournamentRow = {
  id: string
  name: string
  status: string
  start_date: string | null
  end_date: string | null
  discipline_id: string | null
  organization_id: string | null
  organizer_team_id: string | null
  created_by: string | null
}

// Torneos en los que participa o que organiza la cuenta, como eventos de calendario de solo lectura.
export function mapTournamentEvents(
  tournaments: TournamentRow[],
  ctx: {
    tournamentTeamIds: Set<string>
    teamById: Map<string, { id: string; name: string }>
    organizationById: Map<string, OrganizationSource>
    disciplineById: Map<string, Discipline>
  }
) {
  const { tournamentTeamIds, teamById, organizationById, disciplineById } = ctx
  return tournaments
    .filter((tournament) => {
      return Boolean(
        (tournament.organization_id && organizationById.has(tournament.organization_id)) ||
          (tournament.organizer_team_id && teamById.has(tournament.organizer_team_id)) ||
          tournamentTeamIds.has(tournament.id)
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
}
