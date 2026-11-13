import { FormEvent } from 'react';
import { supabase } from '../../../../../../lib/supabase';
import type { usePlayersState } from '../../_hooks/use-players-state';
import type { createPlayersRoster } from './roster';

export function createPlayersAddAction(ctx: ReturnType<typeof usePlayersState> & ReturnType<typeof createPlayersRoster>) {
  const { error, existingPlayerId, isSubstitute, loadRoster, message, playerName, selectedFixtureId, selectedTeamId, setAvailablePlayers, setBusy, setError, setExistingPlayerId, setIsSubstitute, setMessage, setPlayerName, setShirtNumber, shirtNumber } = ctx

  const addPlayer = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!supabase || !selectedFixtureId || !selectedTeamId) return;

    const parsedNumber = Number(shirtNumber);
    if (!Number.isInteger(parsedNumber) || parsedNumber < 0 || parsedNumber > 99) {
      setError("El número debe ser un entero entre 0 y 99.");
      return;
    }

    setBusy(true);
    setError("");
    setMessage("");

    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) {
      setError("Debes iniciar sesión para agregar jugadores.");
      setBusy(false);
      return;
    }

    let playerId = existingPlayerId;

    if (!playerId) {
      const trimmedName = playerName.trim();
      if (!trimmedName) {
        setError("Escribe el nombre del jugador o selecciona uno existente.");
        setBusy(false);
        return;
      }

      const { data: createdPlayer, error: playerError } = await supabase
        .from("players")
        .insert({
          full_name: trimmedName,
          shirt_number: parsedNumber,
          created_by: userData.user.id,
        })
        .select("id,full_name,shirt_number")
        .single();

      if (playerError || !createdPlayer) {
        setError(playerError?.message ?? "No se pudo crear el jugador.");
        setBusy(false);
        return;
      }

      playerId = createdPlayer.id;
      setAvailablePlayers((current) => [
        ...current,
        {
          id: createdPlayer.id,
          teamId: selectedTeamId,
          name: createdPlayer.full_name,
          number: createdPlayer.shirt_number,
          isSubstitute,
        },
      ]);
    }

    const { error: teamPlayerError } = await supabase
      .from("team_players")
      .upsert(
        {
          team_id: selectedTeamId,
          player_id: playerId,
          is_substitute: isSubstitute,
        },
        { onConflict: "team_id,player_id", ignoreDuplicates: true },
      );

    if (teamPlayerError) {
      setError(teamPlayerError.message);
      setBusy(false);
      return;
    }

    const { error: fixturePlayerError } = await supabase
      .from("fixture_players")
      .upsert(
        {
          fixture_id: selectedFixtureId,
          team_id: selectedTeamId,
          player_id: playerId,
          shirt_number: parsedNumber,
          is_substitute: isSubstitute,
        },
        { onConflict: "fixture_id,player_id" },
      );

    if (fixturePlayerError) {
      setError(fixturePlayerError.message);
    } else {
      setMessage(`${playerName || "Jugador"} agregado a la fecha seleccionada.`);
      setExistingPlayerId("");
      setPlayerName("");
      setShirtNumber("");
      setIsSubstitute(false);
      await loadRoster();
    }

    setBusy(false);
  };

  return {
    addPlayer,
  }
}
