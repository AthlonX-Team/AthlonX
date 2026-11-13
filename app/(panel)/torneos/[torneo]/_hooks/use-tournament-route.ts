'use client'

import { useMemo, useState } from 'react';
import { useTournamentRouteSync } from './use-tournament-route-sync';
import { useParams, useRouter } from 'next/navigation';
import { supabase } from '../../../../../lib/supabase';
import { FixtureMatch, MatchPlayer, Team, Tournament } from '../_components/types';
import { emptyTournamentReportStats } from '../_components/utils';

// Estado, carga y efectos del torneo. Devuelve todo lo que declara el bloque.
export function useTournamentRoute() {
  const params = useParams<{ torneo: string }>();
  const router = useRouter();
  const [tournament, setTournament] = useState<Tournament | null>(null);
  const [section, setSection] = useState("Resumen");
  const [role, setRole] = useState("atleta");
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const [printReport, setPrintReport] = useState(false);
  useTournamentRouteSync({ setCurrentUserId, setTournament, params, role, setRole, router });
  const divisions = useMemo(
    () =>
      tournament?.divisionRows.length
        ? tournament.divisionRows.map((division) => division.name)
        : Array.from(new Set(tournament?.teams.map((team) => team.division) ?? [])),
    [tournament?.divisionRows, tournament?.teams],
  );

  return {
    params,
    router,
    tournament,
    setTournament,
    section,
    setSection,
    role,
    setRole,
    currentUserId,
    setCurrentUserId,
    notice,
    setNotice,
    printReport,
    setPrintReport,
    divisions,
  }
}
