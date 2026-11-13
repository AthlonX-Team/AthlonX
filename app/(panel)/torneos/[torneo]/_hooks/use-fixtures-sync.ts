import { useEffect } from 'react';
import type { FixturesVm } from './fixtures-vm';

// Efectos de la pestaña de fixtures: sincroniza el estado con los partidos recibidos.
export function useFixturesSync(vm: FixturesVm) {
  const { setFixtureMatches, setFixtureRecords, matches, initialFixtureDates } = vm
  useEffect(() => {
    setFixtureMatches(matches);
    setFixtureRecords(initialFixtureDates);
  }, [matches, initialFixtureDates]);
}
