import { BasketballTournamentPanels } from '../../../../../../Components/basketball-tournament-panels'
import type { useTournamentData } from '../_hooks/use-tournament-data'

export function createTournamentBase(ctx: ReturnType<typeof useTournamentData>) {
  const { availableDisciplines, availableModalities, competitionFormat, currentUserId, data, editMode, isFootballEightKnockout, ownerId, section, storedFixtureDates } = ctx

  const tournament = { ...data.tournament, fixtureMatches: data.matches ?? [] }
  const teams = data.teams ?? []
  const uniqueTeams = Array.from(new Map(teams.map((team) => [team.id, team])).values())
  const matches = data.matches ?? []
  const dates = Array.from(new Set([...matches.map((match) => match.date_number), ...storedFixtureDates])).sort((left, right) => left - right)
  const fixtureDates = Array.from(new Map(matches.map((match) => [match.fixture_id, { fixtureId: match.fixture_id, dateNumber: match.date_number, calendarDate: match.calendar_date }])).values()).sort(
    (left, right) => left.dateNumber - right.dateNumber
  )
  const showKnockout = competitionFormat !== 'quick_league'
  const showFixtureSections = !isFootballEightKnockout
  const canManage = Boolean(currentUserId && currentUserId === ownerId)
  const basketballPanel = (value: 'resumen' | 'tablas' | 'fixtures' | 'partidos' | 'equipos' | 'general') => (
    <BasketballTournamentPanels tournamentId={tournament.id} tournamentName={tournament.name} section={value} canManage={canManage && (value !== 'partidos' || editMode)} />
  )
  const disciplines = availableDisciplines.length ? availableDisciplines : tournament.discipline ? [tournament.discipline] : []
  const modalities = availableModalities.length ? availableModalities : tournament.modality ? [{ ...tournament.modality, discipline_id: tournament.discipline?.id }] : []

  return {
    tournament,
    teams,
    uniqueTeams,
    matches,
    dates,
    fixtureDates,
    showKnockout,
    showFixtureSections,
    canManage,
    basketballPanel,
    disciplines,
    modalities,
  }
}
