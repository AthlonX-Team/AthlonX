import { BasketballTournamentPanels } from '../../../../../../Components/basketball-tournament-panels'
import type { useTournamentData } from '../_hooks/use-tournament-data'

export function createTournamentBase(ctx: ReturnType<typeof useTournamentData>) {
  const { availableDisciplines, availableModalities, competitionFormat, currentUserId, data, editMode, isFootballEightKnockout, ownerId, runsMatches, section, storedFixtureDates } = ctx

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
  // canManage: el creador, que edita todo el torneo. canRunMatches: además el staff con permiso de árbitro vigente,
  // que solo dirige los partidos (la base de datos aplica la misma regla con tournament_runs_matches).
  const canManage = Boolean(currentUserId && currentUserId === ownerId)
  const canRunMatches = canManage || runsMatches
  const basketballPanel = (value: 'resumen' | 'tablas' | 'fixtures' | 'partidos' | 'equipos' | 'general') => (
    <BasketballTournamentPanels
      tournamentId={tournament.id}
      tournamentName={tournament.name}
      section={value}
      canManage={value === 'partidos' ? canRunMatches && editMode : canManage}
    />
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
    canRunMatches,
    basketballPanel,
    disciplines,
    modalities,
  }
}
