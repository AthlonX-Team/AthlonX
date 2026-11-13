import type { useTournamentcallupspanelState } from './use-tournament-callups-panel-state'
import type { createTournamentcallupspanelPart1 } from '../actions/tournament-callups-panel/part-1'
import type { createTournamentcallupspanelPart2 } from '../actions/tournament-callups-panel/part-2'
import type { createTournamentcallupspanelPart3 } from '../actions/tournament-callups-panel/part-3'

// Objeto con estado, acciones y derivados de tournament-callups-panel.
export type TournamentcallupspanelVm = ReturnType<typeof useTournamentcallupspanelState> &
  ReturnType<typeof createTournamentcallupspanelPart1> &
  ReturnType<typeof createTournamentcallupspanelPart2> &
  ReturnType<typeof createTournamentcallupspanelPart3>
