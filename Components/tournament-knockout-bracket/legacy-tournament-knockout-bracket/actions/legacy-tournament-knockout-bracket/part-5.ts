import { ManualPairing } from '../../../types';
import type { useLegacytournamentknockoutbracketState } from '../../_hooks/use-legacy-tournament-knockout-bracket-state';
import type { createLegacytournamentknockoutbracketPart1 } from './part-1';
import type { createLegacytournamentknockoutbracketPart2 } from './part-2';
import type { createLegacytournamentknockoutbracketPart3 } from './part-3';
import type { createLegacytournamentknockoutbracketPart4 } from './part-4';

export function createLegacytournamentknockoutbracketPart5(ctx: ReturnType<typeof useLegacytournamentknockoutbracketState> & ReturnType<typeof createLegacytournamentknockoutbracketPart1> & ReturnType<typeof createLegacytournamentknockoutbracketPart2> & ReturnType<typeof createLegacytournamentknockoutbracketPart3> & ReturnType<typeof createLegacytournamentknockoutbracketPart4>) {
  const { setManualPairings } = ctx

  // Actualiza un campo del cruce manual sin modificar los demás valores.
    function updateManualPairing(
      index: number,
      field: keyof ManualPairing,
      value: string,
    ) {
      setManualPairings((current) => current.map((pairing, pairingIndex) => (
        pairingIndex === index ? { ...pairing, [field]: value } : pairing
      )))
    }

  return {
    updateManualPairing,
  }
}
