import { Row } from '../../../types';
import { calculateDivisionRows } from '../../../utils';
import type { useStandingssectionState } from '../../_hooks/use-standings-section-state';

export function createStandingssectionPart1(ctx: ReturnType<typeof useStandingssectionState>) {
  const { teams, matches, adjustments, tiebreakers, pointValues, isFootball } = ctx

  function divisionMatches(divisionId: string) {
      return matches.filter((match) => match.division_id === divisionId)
    }
  function calculateStandings(divisionId: string): Row[] {
      return calculateDivisionRows({ teams, matches, divisionId, adjustments, tiebreakers, points: pointValues ?? (isFootball ? { win: 3, draw: 1, loss: 0 } : { win: 4, draw: 2, loss: 0 }) })
    }
  // Las fechas pueden no empezar en 1 (fixtures borrados o fases nuevas): se cuenta hasta la última.
    const lastScheduledDate = Math.max(0, ...matches.map((match) => match.date_number))

  return {
    divisionMatches,
    calculateStandings,
    lastScheduledDate,
  }
}
