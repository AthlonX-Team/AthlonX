import type { FixtureGroup } from '../_hooks/use-fixtures-section'
import { DraftNewFixtureMatch, FixtureDateChange, FixtureMatchChange, FixtureNewMatch, FixtureTimeChange } from './types'

type DraftPair = { localTeamId: string; visitorTeamId: string }

// Valida los cambios de una fecha y los arma para guardarlos. Devuelve el primer error o los cambios listos.
export function buildDateSave({
  date,
  fixture,
  newMatches,
  deletedMatchIds,
  draftPairs,
  draftTimes,
  startDate,
}: {
  date: number
  fixture: FixtureGroup | undefined
  newMatches: DraftNewFixtureMatch[]
  deletedMatchIds: string[]
  draftPairs: Record<string, DraftPair>
  draftTimes: Record<string, string>
  startDate: string | null
}):
  | { error: string }
  | {
      dateChanges: FixtureDateChange[]
      timeChanges: FixtureTimeChange[]
      matchChanges: FixtureMatchChange[]
      addedMatches: FixtureNewMatch[]
      deletedForDate: string[]
    } {
  if (!fixture?.matches[0]?.fixture_id) return { error: 'No se pudo identificar el fixture de esta fecha.' }
  const deletedForDate = deletedMatchIds.filter((id) => fixture.matches.some((match) => match.id === id))
  const visibleMatches = fixture.matches.filter((match) => !deletedForDate.includes(match.id))
  const usedTeams = new Set<string>()
  for (const match of visibleMatches) {
    const pair = draftPairs[match.id] || { localTeamId: match.local_team_id, visitorTeamId: match.visitor_team_id }
    if (!pair.localTeamId || !pair.visitorTeamId || pair.localTeamId === pair.visitorTeamId || usedTeams.has(pair.localTeamId) || usedTeams.has(pair.visitorTeamId)) {
      return { error: `Revisa los enfrentamientos de la Fecha ${date}: los equipos deben ser diferentes y no repetirse.` }
    }
    usedTeams.add(pair.localTeamId)
    usedTeams.add(pair.visitorTeamId)
  }
  for (const match of newMatches) {
    if (!match.localTeamId || !match.visitorTeamId || match.localTeamId === match.visitorTeamId || usedTeams.has(match.localTeamId) || usedTeams.has(match.visitorTeamId)) {
      return { error: `Revisa los nuevos enfrentamientos de la Fecha ${date}: los equipos deben ser diferentes y no repetirse.` }
    }
    usedTeams.add(match.localTeamId)
    usedTeams.add(match.visitorTeamId)
  }
  const sourceDate = fixture.matches[0].calendar_date || startDate || ''
  const dateChanges = fixture.calendarDate !== sourceDate ? [{ fixtureId: fixture.matches[0].fixture_id, calendarDate: fixture.calendarDate || null }] : []
  const timeChanges = visibleMatches.flatMap((match) => {
    const nextTime = draftTimes[match.id] || ''
    return nextTime !== (match.scheduled_time || '') ? [{ matchId: match.id, scheduledTime: nextTime || null }] : []
  })
  const matchChanges = visibleMatches.flatMap((match) => {
    const nextPair = draftPairs[match.id] || { localTeamId: match.local_team_id, visitorTeamId: match.visitor_team_id }
    return nextPair.localTeamId !== match.local_team_id || nextPair.visitorTeamId !== match.visitor_team_id
      ? [{ matchId: match.id, localTeamId: nextPair.localTeamId, visitorTeamId: nextPair.visitorTeamId }]
      : []
  })
  const addedMatches = newMatches.map((match) => ({
    fixtureId: fixture.matches[0].fixture_id,
    divisionId: match.divisionId,
    localTeamId: match.localTeamId,
    visitorTeamId: match.visitorTeamId,
    scheduledTime: match.scheduledTime || null,
  }))
  if (!dateChanges.length && !timeChanges.length && !matchChanges.length && !addedMatches.length && !deletedForDate.length) return { error: 'No hay cambios nuevos para guardar.' }
  return { dateChanges, timeChanges, matchChanges, addedMatches, deletedForDate }
}
