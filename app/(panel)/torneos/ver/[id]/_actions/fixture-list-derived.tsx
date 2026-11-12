import type { useFixtureListState } from '../_hooks/use-fixture-list-state';

export function createFixtureDerived(ctx: ReturnType<typeof useFixtureListState>) {
  const { activeDate, fixtureDateNumbers, teams, matches } = ctx

  const fixtureGroups = fixtureDateNumbers.map((date) => ({
    date,
    matches: matches.filter((match) => match.date_number === date),
  }))
  // Escudo de cada equipo en las filas de partidos (si lo tiene).
  const teamLogo = (teamId: string | null | undefined) => teams.find((team) => team.id === teamId)?.logo_url ?? null

  const shownDate = activeDate !== null && fixtureDateNumbers.includes(activeDate) ? activeDate : (fixtureDateNumbers[0] ?? null)

  return {
    fixtureGroups,
    teamLogo,
    shownDate,
  }
}
