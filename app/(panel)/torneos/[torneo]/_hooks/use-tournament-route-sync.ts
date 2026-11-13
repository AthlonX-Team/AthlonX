import { useEffect } from 'react';
import { loadRouteTournament } from '../_lib/load-route-tournament';
import type { FixtureMatch, MatchPlayer, Team, Tournament } from '../_components/types';
import { emptyTournamentReportStats } from '../_components/utils';
import type { useTournamentRoute } from './use-tournament-route';

// Carga y sincronización del torneo de la ruta: se vuelve a leer al cambiar la ruta y al cambiar de rol.
export function useTournamentRouteSync({ setCurrentUserId, setTournament, params, role, setRole, router }: Pick<ReturnType<typeof useTournamentRoute>, 'params' | 'router' | 'role' | 'setRole' | 'setTournament' | 'setCurrentUserId'>) {
  useEffect(() => {
    void loadRouteTournament({ slug: params.torneo, router, setTournament, setCurrentUserId });
    const storedRole = window.localStorage.getItem("athlonx-active-role");
    if (storedRole) setRole(storedRole);
    const syncRole = (event: Event) =>
      setRole((event as CustomEvent<string>).detail);
    window.addEventListener("athlonx-role-change", syncRole);
    return () => window.removeEventListener("athlonx-role-change", syncRole);
  }, [params.torneo]);
}
