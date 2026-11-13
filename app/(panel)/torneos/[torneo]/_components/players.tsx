'use client'

import { FormEvent, useEffect, useState } from 'react';
import { UserPlus } from 'lucide-react';
import { supabase } from '../../../../../lib/supabase';
import { StyledSelect } from '../../../../../Components/styled-select';
import { Empty } from './empty';
import { FixtureDate, FixtureRosterPlayer, MatchPlayer, Team } from './types';
import { initials } from './utils';

export function Players({
  teams,
  fixtureDates,
  initialPlayers,
  canManage,
}: {
  teams: Team[];
  fixtureDates: FixtureDate[];
  initialPlayers: MatchPlayer[];
  canManage: boolean;
}) {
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

  const loadRoster = async () => {
    if (!supabase || !selectedFixtureId || !selectedTeamId) {
      setRoster([]);
      setEditingPlayerIds(new Set());
      return;
    }

    setLoading(true);
    const { data, error: rosterError } = await supabase
      .from("fixture_players")
      .select("id,team_id,player_id,shirt_number,is_substitute,players(full_name)")
      .eq("fixture_id", selectedFixtureId)
      .eq("team_id", selectedTeamId)
      .order("shirt_number");

    if (rosterError) {
      setError(rosterError.message);
      setRoster([]);
      setEditingPlayerIds(new Set());
    } else {
      setError("");
      setRoster(
        (data ?? [])
          .map((row: any) => ({
            id: row.id,
            playerId: row.player_id,
            teamId: row.team_id,
            name: row.players?.full_name ?? "Jugador sin nombre",
            number: row.shirt_number,
            isSubstitute: row.is_substitute,
          }))
          .filter((player) => player.name),
      );
      setEditingPlayerIds(new Set());
    }

    setLoading(false);
  };

  useEffect(() => {
    void loadRoster();
  }, [selectedFixtureId, selectedTeamId]);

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

  const savePlayer = async (player: FixtureRosterPlayer) => {
    if (!supabase || !canManage || !editingPlayerIds.has(player.id)) return;

    setBusy(true);
    setError("");
    const { error: saveError } = await supabase
      .from("fixture_players")
      .update({
        shirt_number: player.number,
        is_substitute: player.isSubstitute,
      })
      .eq("id", player.id);

    if (saveError) {
      setError(saveError.message);
    } else {
      setEditingPlayerIds((current) => {
        const next = new Set(current);
        next.delete(player.id);
        return next;
      });
      setMessage(`${player.name} actualizado.`);
    }

    setBusy(false);
  };

  const removePlayer = async (player: FixtureRosterPlayer) => {
    if (!supabase || !canManage) return;

    setBusy(true);
    setError("");
    const { data, error: removeError } = await supabase
      .from("fixture_players")
      .delete()
      .eq("id", player.id)
      .select("id");

    if (removeError) {
      setError(removeError.message);
    } else if (!data?.length) {
      setError("Supabase no eliminó al jugador de esta fecha.");
    } else {
      setRoster((current) => current.filter((item) => item.id !== player.id));
      setEditingPlayerIds((current) => {
        const next = new Set(current);
        next.delete(player.id);
        return next;
      });
      setMessage(`${player.name} eliminado de la fecha seleccionada.`);
    }

    setBusy(false);
  };

  if (!fixtureDates.length) {
    return (
      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="font-heading text-3xl font-black uppercase">Jugadores</h2>
        <Empty text="Primero genera al menos un fixture para registrar jugadores por fecha." />
      </section>
    );
  }

  return (
    <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="font-heading text-sm uppercase tracking-[.2em] text-[#70b719]">
            Plantillas por jornada
          </p>
          <h2 className="mt-1 font-heading text-3xl font-black uppercase">
            Jugadores
          </h2>
          <p className="mt-1 text-slate-500">
            Registra una nómina diferente para cada equipo y fecha.
          </p>
        </div>
        <UserPlus className="text-[#70b719]" size={28} />
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <StyledSelect label="Fecha del fixture" value={selectedFixtureId} onChange={setSelectedFixtureId} options={fixtureDates.map((fixtureDate) => ({ value: fixtureDate.id, label: `Fecha ${fixtureDate.date}${fixtureDate.calendarDate ? ` · ${fixtureDate.calendarDate}` : ""}` }))} />
        <StyledSelect label="Equipo" value={selectedTeamId} onChange={setSelectedTeamId} options={teams.map((team) => ({ value: team.id || '', label: `${team.name} · ${team.division}` }))} />
      </div>

      <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-heading text-2xl font-black uppercase">
              {selectedTeam?.name ?? "Equipo"}
            </h3>
            <p className="text-sm text-slate-500">
              Fecha {selectedDate?.date ?? ""} · {roster.length} jugadores registrados
            </p>
          </div>
          {!canManage && (
            <span className="rounded-full bg-slate-200 px-3 py-1 text-xs font-bold text-slate-600">
              Solo lectura
            </span>
          )}
        </div>

        {loading ? (
          <p className="mt-5 text-slate-500">Cargando plantilla...</p>
        ) : (
          <div className="mt-4 space-y-3">
            {roster.map((player) => (
              (() => {
                const isEditing = editingPlayerIds.has(player.id);

                return (
                  <div
                    key={player.id}
                    className="grid gap-3 rounded-lg border border-slate-200 bg-white p-3 md:grid-cols-[minmax(0,1fr)_120px_150px_auto_auto] md:items-center"
                  >
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#e9fbd0] font-bold text-[#4c8500]">
                    {initials(player.name)}
                  </span>
                  <div>
                    <p className="font-bold">{player.name}</p>
                    <p className="text-xs uppercase text-slate-500">
                      {player.isSubstitute ? "Suplente" : "En cancha"}
                    </p>
                  </div>
                </div>
                <label className="text-sm font-semibold">
                  Número
                  <input
                    type="number"
                    min="0"
                    max="99"
                    value={player.number}
                    disabled={!canManage || !isEditing}
                    onChange={(event) => {
                      const number = Number(event.target.value);
                      setRoster((current) =>
                        current.map((item) =>
                          item.id === player.id ? { ...item, number } : item,
                        ),
                      );
                    }}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 disabled:bg-slate-100"
                  />
                </label>
                <label className="flex items-center gap-2 text-sm font-semibold">
                  <input
                    type="checkbox"
                    checked={player.isSubstitute}
                    disabled={!canManage || !isEditing}
                    onChange={(event) => {
                      const substitute = event.target.checked;
                      setRoster((current) =>
                        current.map((item) =>
                          item.id === player.id
                            ? { ...item, isSubstitute: substitute }
                            : item,
                        ),
                      );
                    }}
                  />
                  Suplente
                </label>
                {canManage && isEditing && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void savePlayer(player)}
                    className="rounded-lg border border-[#70b719] px-3 py-2 text-sm font-bold text-[#4c8500] disabled:opacity-40"
                  >
                    Guardar
                  </button>
                )}
                {canManage && !isEditing && (
                  <button
                    type="button"
                    disabled
                    className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-bold text-slate-400"
                  >
                    Guardado
                  </button>
                )}
                {canManage && !isEditing && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      setEditingPlayerIds((current) => {
                        const next = new Set(current);
                        next.add(player.id);
                        return next;
                      })
                    }
                    className="rounded-lg border border-[#70b719] px-3 py-2 text-sm font-bold text-[#4c8500] disabled:opacity-40"
                  >
                    Editar
                  </button>
                )}
                {canManage && isEditing && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void removePlayer(player)}
                    className="rounded-lg border border-red-200 px-3 py-2 text-sm font-bold text-red-600 disabled:opacity-40"
                  >
                    Eliminar
                  </button>
                )}
                {canManage && !isEditing && (
                  <button
                    type="button"
                    disabled
                    className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-bold text-slate-400"
                  >
                    Eliminar
                  </button>
                )}
                  </div>
                );
              })()
            ))}
            {!roster.length && (
              <p className="rounded-lg border border-dashed border-slate-300 bg-white p-4 text-slate-500">
                No hay jugadores registrados para este equipo en esta fecha.
              </p>
            )}
          </div>
        )}
      </div>

      {canManage && (
        <form
          onSubmit={addPlayer}
          className="mt-6 rounded-xl border border-slate-200 p-4"
        >
          <h3 className="font-heading text-2xl font-black uppercase">
            Agregar jugador
          </h3>
          <div className="mt-4 grid gap-4 lg:grid-cols-[1.2fr_1fr_140px_auto] lg:items-end">
            <StyledSelect label="Jugador existente" value={existingPlayerId} onChange={setExistingPlayerId} options={[{ value: '', label: 'Crear jugador nuevo' }, ...teamPlayers.map((player) => ({ value: player.id, label: player.name }))]} />
            <label className="font-semibold">
              Nombre nuevo
              <input
                value={playerName}
                disabled={Boolean(existingPlayerId)}
                onChange={(event) => setPlayerName(event.target.value)}
                placeholder="Nombre completo"
                className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-3 font-normal disabled:bg-slate-100"
              />
            </label>
            <label className="font-semibold">
              Número
              <input
                type="number"
                min="0"
                max="99"
                value={shirtNumber}
                onChange={(event) => setShirtNumber(event.target.value)}
                placeholder="10"
                className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-3 font-normal"
              />
            </label>
            <label className="flex items-center gap-2 pb-3 font-semibold">
              <input
                type="checkbox"
                checked={isSubstitute}
                onChange={(event) => setIsSubstitute(event.target.checked)}
              />
              Suplente
            </label>
          </div>
          <button
            type="submit"
            disabled={busy}
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#B4FF45] px-4 py-3 font-bold text-[#081522] disabled:opacity-40"
          >
            <UserPlus size={18} />
            Agregar a esta fecha
          </button>
        </form>
      )}

      {error && (
        <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm font-semibold text-red-700">
          {error}
        </p>
      )}
      {message && (
        <p role="status" className="mt-4 rounded-lg bg-[#e9fbd0] p-3 text-sm font-semibold text-[#365e00]">
          {message}
        </p>
      )}
    </section>
  );
}
