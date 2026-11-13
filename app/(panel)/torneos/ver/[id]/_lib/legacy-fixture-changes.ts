import type { Tournament } from './types'

type DraftPair = { localTeamId: string; visitorTeamId: string }
type FixtureMatchRow = Tournament['fixtureMatches'] extends (infer T)[] | undefined ? T : never
type FixtureGroupRow = { date: number; matches: FixtureMatchRow[]; calendarDate: string }

// Cambios pendientes de la versión anterior: fechas, horarios y enfrentamientos distintos de los guardados.
export function buildLegacyChanges({ tournament, fixtureMatches, fixtureGroups, draftTimes, draftPairs }: {
  tournament: Pick<Tournament, 'start_date'>
  fixtureMatches: FixtureMatchRow[]
  fixtureGroups: FixtureGroupRow[]
  draftTimes: Record<string, string>
  draftPairs: Record<string, DraftPair>
}) {
  const dateChanges = fixtureGroups.flatMap((fixture) => {
    const sourceMatch = fixture.matches[0]
    const sourceDate = sourceMatch?.calendar_date || tournament.start_date || ''
    return sourceMatch?.fixture_id && fixture.calendarDate !== sourceDate ? [{ fixtureId: sourceMatch.fixture_id, calendarDate: fixture.calendarDate || null }] : []
  })
  const timeChanges = fixtureMatches.flatMap((match) => {
    const nextTime = draftTimes[match.id] || ''
    return nextTime !== (match.scheduled_time || '') ? [{ matchId: match.id, scheduledTime: nextTime || null }] : []
  })
  const matchChanges = fixtureMatches.flatMap((match) => {
    const nextPair = draftPairs[match.id] || { localTeamId: match.local_team_id, visitorTeamId: match.visitor_team_id }
    return nextPair.localTeamId !== match.local_team_id || nextPair.visitorTeamId !== match.visitor_team_id
      ? [{ matchId: match.id, localTeamId: nextPair.localTeamId, visitorTeamId: nextPair.visitorTeamId }]
      : []
  })
  return { dateChanges, timeChanges, matchChanges }
}

