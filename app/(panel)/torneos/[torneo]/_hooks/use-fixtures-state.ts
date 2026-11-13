import { useState } from 'react';
import type { FixtureMatch, FixtureDate, Team } from '../_components/types';

// Estado y valores derivados de la pestaña de fixtures.
export function useFixturesState({ tournamentId, startDate, teams, matches, divisions, initialFixtureDates, canManage }: { tournamentId?: string; startDate?: string; teams: Team[]; matches: FixtureMatch[]; divisions: string[]; initialFixtureDates: FixtureDate[]; canManage: boolean }) {
  const [fixtureMatches, setFixtureMatches] = useState(matches);
  const [fixtureRecords, setFixtureRecords] = useState(initialFixtureDates);
  const [mode, setMode] = useState<"automatic" | "manual">("automatic");
  const [totalDates, setTotalDates] = useState("3");
  const [matchesPerDate, setMatchesPerDate] = useState("6");
  const [selectedDivision, setSelectedDivision] = useState(divisions[0] ?? "");
  const [manualDate, setManualDate] = useState("1");
  const [manualLocal, setManualLocal] = useState("");
  const [manualVisitor, setManualVisitor] = useState("");
  const [manualTime, setManualTime] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [printDate, setPrintDate] = useState<number | null>(null);


  const divisionTeams = teams.filter((team) => team.division === selectedDivision);
  const fixtureDateMap = new Map<number, FixtureDate>();
  fixtureRecords.forEach((fixture) => fixtureDateMap.set(fixture.date, fixture));
  fixtureMatches.forEach((match) => {
    if (!fixtureDateMap.has(match.date) && match.fixtureId) {
      fixtureDateMap.set(match.date, {
        id: match.fixtureId,
        date: match.date,
        calendarDate: match.calendarDate,
        isLocked: match.fixtureLocked ?? false,
      });
    }
  });
  const fixtureDates = Array.from(fixtureDateMap.values()).sort(
    (first, second) => first.date - second.date,
  );
  const lockedDates = new Set(
    fixtureDates
      .filter((fixture) => fixture.isLocked)
      .map((fixture) => fixture.date),
  );
  const printableMatches = fixtureMatches.filter(
    (match) => match.date === printDate,
  );

  return {
    tournamentId, startDate, teams, matches, divisions, initialFixtureDates, canManage,
    fixtureMatches,
    setFixtureMatches,
    fixtureRecords,
    setFixtureRecords,
    mode,
    setMode,
    totalDates,
    setTotalDates,
    matchesPerDate,
    setMatchesPerDate,
    selectedDivision,
    setSelectedDivision,
    manualDate,
    setManualDate,
    manualLocal,
    setManualLocal,
    manualVisitor,
    setManualVisitor,
    manualTime,
    setManualTime,
    busy,
    setBusy,
    message,
    setMessage,
    error,
    setError,
    printDate,
    setPrintDate,
    divisionTeams,
    fixtureDateMap,
    fixtureDates,
    lockedDates,
    printableMatches,
  }
}
