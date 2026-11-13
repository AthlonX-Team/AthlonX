import { useEffect } from 'react';
import type { PlayersVm } from './players-vm';

// Efectos de la pestaña de jugadores: selección de partido y carga de la plantilla.
export function usePlayersSync(vm: PlayersVm) {
  const { fixtureDates, loadRoster, selectedFixtureId, selectedTeamId, setSelectedFixtureId, setSelectedTeamId, teams } = vm
  useEffect(() => {
    if (!fixtureDates.some((fixtureDate) => fixtureDate.id === selectedFixtureId)) {
      setSelectedFixtureId(fixtureDates[0]?.id ?? "");
    }
  }, [fixtureDates, selectedFixtureId]);
  useEffect(() => {
    if (!teams.some((team) => team.id === selectedTeamId)) {
      setSelectedTeamId(teams[0]?.id ?? "");
    }
  }, [teams, selectedTeamId]);
  useEffect(() => {
    void loadRoster();
  }, [selectedFixtureId, selectedTeamId]);
}
