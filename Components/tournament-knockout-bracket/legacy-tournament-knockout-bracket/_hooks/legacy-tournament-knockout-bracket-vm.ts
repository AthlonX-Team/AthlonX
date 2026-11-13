import type { useLegacytournamentknockoutbracketState } from './use-legacy-tournament-knockout-bracket-state'
import type { createLegacytournamentknockoutbracketPart1 } from '../actions/legacy-tournament-knockout-bracket/part-1'
import type { createLegacytournamentknockoutbracketPart2 } from '../actions/legacy-tournament-knockout-bracket/part-2'
import type { createLegacytournamentknockoutbracketPart3 } from '../actions/legacy-tournament-knockout-bracket/part-3'
import type { createLegacytournamentknockoutbracketPart4 } from '../actions/legacy-tournament-knockout-bracket/part-4'
import type { createLegacytournamentknockoutbracketPart5 } from '../actions/legacy-tournament-knockout-bracket/part-5'

// Objeto con estado, acciones y derivados de legacy-tournament-knockout-bracket.
export type LegacytournamentknockoutbracketVm = ReturnType<typeof useLegacytournamentknockoutbracketState> &
  ReturnType<typeof createLegacytournamentknockoutbracketPart1> &
  ReturnType<typeof createLegacytournamentknockoutbracketPart2> &
  ReturnType<typeof createLegacytournamentknockoutbracketPart3> &
  ReturnType<typeof createLegacytournamentknockoutbracketPart4> &
  ReturnType<typeof createLegacytournamentknockoutbracketPart5>
