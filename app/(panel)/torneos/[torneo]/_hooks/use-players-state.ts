import { useState } from 'react';
import type { FixtureDate, FixtureRosterPlayer, MatchPlayer, Team } from '../_components/types';

// Estado y valores derivados de la pestaña de jugadores.
export function usePlayersState({ teams, fixtureDates, initialPlayers, canManage }: { teams: Team[]; fixtureDates: FixtureDate[]; initialPlayers: MatchPlayer[]; canManage: boolean }) {
  const [selectedFixtureId, setSelectedFixtureId] = useState(
    fixtureDates[0]?.id ?? "",
  );
  const [selectedTeamId, setSelectedTeamId] = useState(teams[0]?.id ?? "");
  const [roster, setRoster] = useState<FixtureRosterPlayer[]>([]);
  const [editingPlayerIds, setEditingPlayerIds] = useState<Set<string>>(
    new Set(),
  );
  const [availablePlayers, setAvailablePlayers] = useState(initialPlayers);
  const [existingPlayerId, setExistingPlayerId] = useState("");
  const [playerName, setPlayerName] = useState("");
  const [shirtNumber, setShirtNumber] = useState("");
  const [isSubstitute, setIsSubstitute] = useState(false);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const selectedDate = fixtureDates.find(
    (fixtureDate) => fixtureDate.id === selectedFixtureId,
  );
  const selectedTeam = teams.find((team) => team.id === selectedTeamId);
  const teamPlayers = availablePlayers.filter(
    (player) => player.teamId === selectedTeamId,
  );



  return {
    teams, fixtureDates, initialPlayers, canManage,
    selectedFixtureId,
    setSelectedFixtureId,
    selectedTeamId,
    setSelectedTeamId,
    roster,
    setRoster,
    editingPlayerIds,
    setEditingPlayerIds,
    availablePlayers,
    setAvailablePlayers,
    existingPlayerId,
    setExistingPlayerId,
    playerName,
    setPlayerName,
    shirtNumber,
    setShirtNumber,
    isSubstitute,
    setIsSubstitute,
    loading,
    setLoading,
    busy,
    setBusy,
    message,
    setMessage,
    error,
    setError,
    selectedDate,
    selectedTeam,
    teamPlayers,
  }
}
