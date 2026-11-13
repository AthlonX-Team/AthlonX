import type { useStandingssectionState } from './use-standings-section-state'
import type { createStandingssectionPart1 } from '../actions/standings-section/part-1'
import type { createStandingssectionPart2 } from '../actions/standings-section/part-2'
import type { createStandingssectionPart3 } from '../actions/standings-section/part-3'

// Objeto con estado, acciones y derivados de standings-section.
export type StandingssectionVm = ReturnType<typeof useStandingssectionState> &
  ReturnType<typeof createStandingssectionPart1> &
  ReturnType<typeof createStandingssectionPart2> &
  ReturnType<typeof createStandingssectionPart3>
