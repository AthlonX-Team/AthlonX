import type { createMatchBasketballActions } from '../_actions/match-basketball-actions'
import type { createMatchCardPanels } from '../_actions/match-card-panels'
import type { createMatchEventActions } from '../_actions/match-event-actions'
import type { createMatchPeriodActions } from '../_actions/match-period-actions'
import type { createMatchShootoutActions } from '../_actions/match-shootout-actions'
import type { createMatchStatsDerived } from '../_actions/match-derived-b'
import type { createMatchStatusDerived } from '../_actions/match-derived-a'
import type { useMatchHighlightState } from './use-match-highlight-state'

// Estado y acciones del partido ya unidos: lo que leen las piezas de MatchHighlight.
export type MatchHighlightVm = ReturnType<typeof useMatchHighlightState> &
  ReturnType<typeof createMatchStatusDerived> &
  ReturnType<typeof createMatchStatsDerived> &
  ReturnType<typeof createMatchBasketballActions> &
  ReturnType<typeof createMatchPeriodActions> &
  ReturnType<typeof createMatchShootoutActions> &
  ReturnType<typeof createMatchEventActions> &
  ReturnType<typeof createMatchCardPanels>
