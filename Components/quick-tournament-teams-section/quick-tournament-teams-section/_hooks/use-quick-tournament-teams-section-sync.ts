import { useEffect } from 'react';
import type { QuicktournamentteamssectionVm } from './use-quick-tournament-teams-section-state';

// Efectos de quick-tournament-teams-section: sincronizan con el estado y con los datos.
export function useQuicktournamentteamssectionSync(vm: QuicktournamentteamssectionVm) {
  const { setExpanded, previousTeamIds, groupedTeams } = vm
  useEffect(() => {
      const currentTeamIds = groupedTeams.map((team) => team.id)
      const previousIds = previousTeamIds.current
  
      if (previousIds) {
        const newlyAddedTeamIds = currentTeamIds.filter((id) => !previousIds.includes(id))
  
        if (newlyAddedTeamIds.length) {
          setExpanded((current) => Array.from(new Set([...current, ...newlyAddedTeamIds])))
        }
      }
  
      previousTeamIds.current = currentTeamIds
    }, [groupedTeams])
}
