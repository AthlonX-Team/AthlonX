import { useEffect } from 'react';
import { createManualPairings } from '../../utils';
import type { LegacytournamentknockoutbracketVm } from './legacy-tournament-knockout-bracket-vm';

// Efectos de legacy-tournament-knockout-bracket: sincronizan con el estado y con los datos.
export function useLegacytournamentknockoutbracketSync(vm: LegacytournamentknockoutbracketVm) {
  const { tournamentId, selectedDivision, setSelectedDivision, setManualPairings, divisions, loadBracket } = vm
  useEffect(() => {
      if (!divisions.some(([id]) => id === selectedDivision)) {
        setSelectedDivision(divisions[0]?.[0] || '')
      }
    }, [divisions, selectedDivision])
  
  // Limpia los cruces manuales cuando cambia la división seleccionada.
    useEffect(() => {
      setManualPairings(createManualPairings())
    }, [selectedDivision])
  
  useEffect(() => {
      void loadBracket()
    }, [selectedDivision, tournamentId])
}
