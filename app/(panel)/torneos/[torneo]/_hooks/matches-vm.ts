import type { useMatchesState } from './use-matches-state'
import type { createMatchClockDerived } from '../_actions/matches/clock-derived'
import type { createMatchRefresh } from '../_actions/matches/refresh'
import type { createMatchFlowActions } from '../_actions/matches/flow-actions'
import type { createMatchScoreActions } from '../_actions/matches/score-actions'
import type { createMatchRenderHelpers } from '../_actions/matches/render-helpers'
import type { createMatchRenderPlayer } from '../_actions/matches/render-player'
import type { createMatchRenderTeams } from '../_actions/matches/render-teams'

// Objeto con el estado y las acciones de la pestaña de partidos.
export type MatchesVm = ReturnType<typeof useMatchesState> &
  ReturnType<typeof createMatchClockDerived> &
  ReturnType<typeof createMatchRefresh> &
  ReturnType<typeof createMatchFlowActions> &
  ReturnType<typeof createMatchScoreActions> &
  ReturnType<typeof createMatchRenderHelpers> &
  ReturnType<typeof createMatchRenderPlayer> &
  ReturnType<typeof createMatchRenderTeams>
