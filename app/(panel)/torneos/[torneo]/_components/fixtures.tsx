'use client'

import { useEffect, useState } from 'react';
import { Plus, Trash2, FileDown } from 'lucide-react';
import { supabase } from '../../../../../lib/supabase';
import { StyledSelect } from '../../../../../Components/styled-select';
import { Empty } from './empty';
import { FixtureDate, FixtureMatch, Team } from './types';
import { buildAutomaticFixturePlan, calendarDateForFixture, calendarDateLabel } from './utils-2';
import { timeLabel } from './utils';

export function Fixtures({
  tournamentId,
  startDate,
  teams,
  divisions,
  matches,
  fixtureDates: initialFixtureDates,
  canManage,
}: {
  tournamentId?: string;
  startDate?: string;
  teams: Team[];
  divisions: string[];
  matches: FixtureMatch[];
  fixtureDates: FixtureDate[];
  canManage: boolean;
}) {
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

  useEffect(() => {
    setFixtureMatches(matches);
    setFixtureRecords(initialFixtureDates);
  }, [matches, initialFixtureDates]);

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

  const generateAutomatic = async () => {
    if (!supabase || !tournamentId) {
      setError("El torneo no tiene un identificador válido de Supabase.");
      return;
    }
    if (fixtureMatches.length) {
      setError("Este torneo ya tiene partidos. No se puede regenerar encima del fixture existente.");
      return;
    }

    const requestedDates = Number(totalDates);
    const requestedMatchesPerDate = Number(matchesPerDate);
    if (!Number.isInteger(requestedDates) || requestedDates < 1) {
      setError("Indica una cantidad válida de fechas.");
      return;
    }
    if (!Number.isInteger(requestedMatchesPerDate) || requestedMatchesPerDate < 1) {
      setError("Indica una cantidad válida de partidos por fecha.");
      return;
    }

    setBusy(true);
    setError("");
    setMessage("");

    try {
      const plan = buildAutomaticFixturePlan(
        teams,
        requestedDates,
        requestedMatchesPerDate,
      );

      if (!plan.length) {
        throw new Error("Agrega al menos dos equipos a una misma división.");
      }

      const createdMatches: FixtureMatch[] = [];
      const createdFixtures: FixtureDate[] = [];
      const planDates = Array.from(new Set(plan.map((match) => match.date)));

      for (const dateNumber of planDates) {
        const existingFixture = fixtureRecords.find(
          (fixture) => fixture.date === dateNumber,
        );
        let fixtureId = existingFixture?.id;

        if (existingFixture?.isLocked) {
          throw new Error(`La Fecha ${dateNumber} ya está guardada. Presiona Editar fixture antes de regenerarla.`);
        }

        if (!fixtureId) {
          const { data: fixtureRow, error: fixtureError } = await supabase
            .from("fixtures")
            .insert({
              tournament_id: tournamentId,
              date_number: dateNumber,
              calendar_date: calendarDateForFixture(startDate, dateNumber),
              generated_at: new Date().toISOString(),
            })
            .select("id")
            .single();

          if (fixtureError || !fixtureRow) {
            throw new Error(fixtureError?.message ?? `No se pudo crear la fecha ${dateNumber}.`);
          }

          fixtureId = fixtureRow.id;
        }

        const calendarDate = existingFixture?.calendarDate ?? calendarDateForFixture(startDate, dateNumber);
        createdFixtures.push({
          id: fixtureId,
          date: dateNumber,
          calendarDate,
          isLocked: false,
        });

        for (const plannedMatch of plan.filter((match) => match.date === dateNumber)) {
          if (!plannedMatch.local.id || !plannedMatch.visitor.id) {
            throw new Error("Todos los equipos deben tener un ID de Supabase.");
          }

          const { data: matchRow, error: matchError } = await supabase
            .from("matches")
            .insert({
              fixture_id: fixtureId,
              division_id: teams.find((team) => team.id === plannedMatch.local.id)?.divisionId ?? null,
              local_team_id: plannedMatch.local.id,
              visitor_team_id: plannedMatch.visitor.id,
              status: "scheduled",
              local_score: 0,
              visitor_score: 0,
              elapsed_seconds: 0,
            })
            .select("id")
            .single();

          if (matchError || !matchRow) {
            throw new Error(matchError?.message ?? "No se pudo crear un partido.");
          }

          createdMatches.push({
            id: matchRow.id,
            fixtureId,
            date: dateNumber,
            calendarDate: calendarDateForFixture(startDate, dateNumber),
            fixtureLocked: false,
            division: plannedMatch.division,
            local: plannedMatch.local.name,
            visitor: plannedMatch.visitor.name,
            localTeamId: plannedMatch.local.id,
            visitorTeamId: plannedMatch.visitor.id,
            time: undefined,
            localScore: 0,
            visitorScore: 0,
            status: "scheduled",
            startedAt: null,
            elapsedSeconds: 0,
          });
        }
      }

      setFixtureRecords((current) => {
        const records = new Map(current.map((fixture) => [fixture.id, fixture]));
        createdFixtures.forEach((fixture) => records.set(fixture.id, fixture));
        return Array.from(records.values());
      });
      setFixtureMatches(createdMatches);
      setMessage(`Fixture generado: ${createdMatches.length} partidos en ${new Set(createdMatches.map((match) => match.date)).size} fechas.`);
    } catch (generationError) {
      setError(generationError instanceof Error ? generationError.message : "No se pudo generar el fixture.");
    } finally {
      setBusy(false);
    }
  };

  const addManualMatch = async () => {
    if (!supabase || !tournamentId) {
      setError("El torneo no tiene un identificador válido de Supabase.");
      return;
    }

    const localTeam = divisionTeams.find((team) => team.id === manualLocal);
    const visitorTeam = divisionTeams.find((team) => team.id === manualVisitor);
    const dateNumber = Number(manualDate);

    if (!localTeam || !visitorTeam || localTeam.id === visitorTeam.id) {
      setError("Selecciona dos equipos diferentes de la misma división.");
      return;
    }
    if (!Number.isInteger(dateNumber) || dateNumber < 1) {
      setError("Indica una fecha válida.");
      return;
    }
    if (lockedDates.has(dateNumber)) {
      setError("Esta fecha está guardada. Presiona Editar fixture para agregar un partido.");
      return;
    }

    setBusy(true);
    setError("");
    setMessage("");
    try {
      let fixtureId = fixtureMatches.find((match) => match.date === dateNumber)?.fixtureId;
      if (!fixtureId) {
        const { data: existingFixture, error: fixtureLookupError } = await supabase
          .from("fixtures")
          .select("id")
          .eq("tournament_id", tournamentId)
          .eq("date_number", dateNumber)
          .maybeSingle();

        if (fixtureLookupError) throw new Error(fixtureLookupError.message);
        fixtureId = existingFixture?.id;
      }
      if (!fixtureId) {
        const { data: fixtureRow, error: fixtureError } = await supabase
          .from("fixtures")
          .insert({
            tournament_id: tournamentId,
            date_number: dateNumber,
            calendar_date: calendarDateForFixture(startDate, dateNumber),
          })
          .select("id")
          .single();
        if (fixtureError || !fixtureRow) throw new Error(fixtureError?.message ?? "No se pudo crear la fecha.");
        fixtureId = fixtureRow.id;
      }

      const { data: matchRow, error: matchError } = await supabase
        .from("matches")
        .insert({
          fixture_id: fixtureId,
          division_id: localTeam.divisionId ?? null,
          local_team_id: localTeam.id,
          visitor_team_id: visitorTeam.id,
          scheduled_time: manualTime || null,
          status: "scheduled",
          local_score: 0,
          visitor_score: 0,
          elapsed_seconds: 0,
        })
        .select("id")
        .single();
      if (matchError || !matchRow) throw new Error(matchError?.message ?? "No se pudo crear el partido.");

      setFixtureMatches((current) => [
        ...current,
        {
          id: matchRow.id,
          fixtureId,
          date: dateNumber,
          calendarDate: calendarDateForFixture(startDate, dateNumber),
          fixtureLocked: false,
          division: selectedDivision,
          local: localTeam.name,
          visitor: visitorTeam.name,
          localTeamId: localTeam.id,
          visitorTeamId: visitorTeam.id,
          time: manualTime || undefined,
          localScore: 0,
          visitorScore: 0,
          status: "scheduled",
          startedAt: null,
          elapsedSeconds: 0,
        },
      ]);
      setMessage("Partido manual agregado al fixture.");
    } catch (manualError) {
      setError(manualError instanceof Error ? manualError.message : "No se pudo agregar el partido.");
    } finally {
      setBusy(false);
    }
  };

  const updateMatchTime = async (match: FixtureMatch, time: string) => {
    if (!supabase || !match.id) return;
    if (lockedDates.has(match.date)) {
      setError("Esta fecha está guardada. Presiona Editar fixture para modificarla.");
      return;
    }

    setFixtureMatches((current) =>
      current.map((item) =>
        item.id === match.id ? { ...item, time: time || undefined } : item,
      ),
    );

    const { error: updateError } = await supabase
      .from("matches")
      .update({ scheduled_time: time || null })
      .eq("id", match.id);

    if (updateError) {
      setError(updateError.message);
    }
  };

  const deleteMatch = async (match: FixtureMatch) => {
    if (!supabase) {
      setError("Supabase no está disponible. No se eliminó el partido.");
      return;
    }
    if (!match.id) {
      setError("El partido no tiene un ID de Supabase. No se puede eliminar.");
      return;
    }
    if (lockedDates.has(match.date)) {
      setError("Esta fecha está guardada. Presiona Editar fixture para modificarla.");
      return;
    }
    if (!window.confirm(`¿Eliminar el partido ${match.local} vs. ${match.visitor}?`)) return;

    setBusy(true);
    setError("");
    try {
      const { data: deletedMatches, error: deleteError } = await supabase
        .from("matches")
        .delete()
        .eq("id", match.id)
        .select("id");

      if (deleteError) throw new Error(deleteError.message);
      if (!deletedMatches?.length) {
        throw new Error("Supabase no eliminó el partido. Verifica los permisos de eliminación.");
      }

      let removedFixture = false;
      if (match.fixtureId) {
        const { count: remainingMatches, error: countError } = await supabase
          .from("matches")
          .select("id", { count: "exact", head: true })
          .eq("fixture_id", match.fixtureId);

        if (countError) throw new Error(countError.message);

        if (remainingMatches === 0) {
          const { data: deletedFixtures, error: fixtureError } = await supabase
            .from("fixtures")
            .delete()
            .eq("id", match.fixtureId)
            .select("id");

          if (fixtureError) throw new Error(fixtureError.message);
          if (!deletedFixtures?.length) {
            throw new Error("Supabase no eliminó la fecha vacía del fixture.");
          }
          removedFixture = true;
        }
      }

      setFixtureMatches((current) => current.filter((item) => item.id !== match.id));
      if (removedFixture) {
        setFixtureRecords((current) => current.filter((fixture) => fixture.id !== match.fixtureId));
      }
      setMessage(removedFixture ? "Partido y fecha vacía eliminados del fixture." : "Partido eliminado del fixture.");
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "No se pudo eliminar el partido.");
    } finally {
      setBusy(false);
    }
  };

  const deleteFixture = async (dateNumber: number) => {
    if (!supabase) {
      setError("Supabase no está disponible. No se eliminó el fixture.");
      return;
    }
    if (!tournamentId) {
      setError("El torneo no tiene un ID de Supabase. No se puede eliminar el fixture.");
      return;
    }
    if (lockedDates.has(dateNumber)) {
      setError("Esta fecha está guardada. Presiona Editar fixture para modificarla.");
      return;
    }
    if (!window.confirm(`¿Eliminar toda la Fecha ${dateNumber} y sus partidos?`)) return;

    setBusy(true);
    setError("");
    try {
      const fixtureIds = Array.from(
        new Set([
          fixtureRecords.find((fixture) => fixture.date === dateNumber)?.id,
          ...fixtureMatches
            .filter((match) => match.date === dateNumber)
            .map((match) => match.fixtureId),
        ].filter((fixtureId): fixtureId is string => Boolean(fixtureId))),
      );

      if (!fixtureIds.length) {
        setFixtureMatches((current) => current.filter((match) => match.date !== dateNumber));
        setFixtureRecords((current) => current.filter((fixture) => fixture.date !== dateNumber));
        setMessage(`Fecha ${dateNumber} eliminada.`);
        return;
      }

      const { error: matchesError } = await supabase
        .from("matches")
        .delete()
        .in("fixture_id", fixtureIds);
      if (matchesError) throw new Error(matchesError.message);

      const { data: deletedFixtures, error: fixtureError } = await supabase
        .from("fixtures")
        .delete()
        .in("id", fixtureIds)
        .select("id");
      if (fixtureError) throw new Error(fixtureError.message);
      if (deletedFixtures?.length !== fixtureIds.length) {
        throw new Error("Supabase no eliminó todas las fechas seleccionadas. Verifica los permisos de eliminación.");
      }

      setFixtureMatches((current) => current.filter((match) => match.date !== dateNumber));
      setFixtureRecords((current) => current.filter((fixture) => fixture.date !== dateNumber));
      setMessage(`Fecha ${dateNumber} eliminada con sus partidos.`);
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "No se pudo eliminar la fecha.");
    } finally {
      setBusy(false);
    }
  };

  const setFixtureSaved = async (dateNumber: number, saved: boolean) => {
    if (!supabase || !tournamentId) return;

    const fixtureIds = Array.from(
      new Set([
        fixtureRecords.find((fixture) => fixture.date === dateNumber)?.id,
        ...fixtureMatches
          .filter((match) => match.date === dateNumber)
          .map((match) => match.fixtureId),
      ].filter((fixtureId): fixtureId is string => Boolean(fixtureId))),
    );

    if (!fixtureIds.length) {
      setError("No se encontró el fixture para guardar.");
      return;
    }

    setBusy(true);
    setError("");
    try {
      const { error: updateError } = await supabase
        .from("fixtures")
        .update({ is_locked: saved })
        .in("id", fixtureIds);

      if (updateError) throw new Error(updateError.message);

      setFixtureMatches((current) =>
        current.map((match) =>
          match.date === dateNumber
            ? { ...match, fixtureLocked: saved }
            : match,
        ),
      );
      setFixtureRecords((current) =>
        current.map((fixture) =>
          fixture.date === dateNumber
            ? { ...fixture, isLocked: saved }
            : fixture,
        ),
      );
      setMessage(saved ? `Fecha ${dateNumber} guardada.` : `Fecha ${dateNumber} habilitada para edición.`);
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : "No se pudo actualizar el fixture.");
    } finally {
      setBusy(false);
    }
  };

  const updateFixtureDate = async (
    fixture: FixtureDate,
    calendarDate: string,
  ) => {
    if (!supabase || !fixture.id || fixture.isLocked || !calendarDate) return;

    setBusy(true);
    setError("");
    try {
      const { error: updateError } = await supabase
        .from("fixtures")
        .update({ calendar_date: calendarDate })
        .eq("id", fixture.id);

      if (updateError) throw new Error(updateError.message);

      setFixtureRecords((current) =>
        current.map((item) =>
          item.id === fixture.id
            ? { ...item, calendarDate }
            : item,
        ),
      );
      setFixtureMatches((current) =>
        current.map((match) =>
          match.fixtureId === fixture.id
            ? { ...match, calendarDate }
            : match,
        ),
      );
      setMessage(`Fecha ${fixture.date} actualizada.`);
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : "No se pudo actualizar la fecha.");
    } finally {
      setBusy(false);
    }
  };

  const openManualMatch = (dateNumber: number) => {
    if (lockedDates.has(dateNumber)) return;
    setMode("manual");
    setManualDate(String(dateNumber));
    window.setTimeout(() => {
      document.getElementById("manual-fixture-form")?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 0);
  };

  const printFixture = (dateNumber: number) => {
    setPrintDate(dateNumber);
    window.setTimeout(() => window.print(), 0);
  };

  return (
    <>
      <section className="mt-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 print:hidden">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-heading text-3xl font-black uppercase">Fixtures</h2>
            <p className="mt-1 text-slate-500">Configura el calendario y crea los partidos oficiales.</p>
          </div>
          {fixtureDates.length > 0 && (
            <span className="rounded-full bg-[#e9fbd0] px-3 py-1 text-sm font-bold text-[#4c8500]">
              {fixtureMatches.length} partidos registrados
            </span>
          )}
        </div>

        {!canManage && !fixtureDates.length && <div className="mt-5"><Empty text="El fixture aún no ha sido generado" /></div>}

        {canManage && (
          <>
            <div className="mt-6 flex gap-2 rounded-xl bg-slate-100 p-1">
              <button type="button" onClick={() => setMode("automatic")} className={`flex-1 rounded-lg px-4 py-3 font-bold ${mode === "automatic" ? "bg-[#081522] text-white" : "text-slate-500"}`}>
                Generación automática
              </button>
              <button type="button" onClick={() => setMode("manual")} className={`flex-1 rounded-lg px-4 py-3 font-bold ${mode === "manual" ? "bg-[#081522] text-white" : "text-slate-500"}`}>
                Configuración manual
              </button>
            </div>

            {mode === "automatic" ? (
              <div className="mt-5 rounded-xl border border-slate-200 p-4">
                <h3 className="font-bold">Todos contra todos</h3>
                <p className="mt-1 text-sm text-slate-500">
                  Los equipos se enfrentan dentro de su división. El sistema prioriza un partido de descanso entre apariciones y repite cruces únicamente cuando es necesario para completar la cantidad exacta indicada.
                </p>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <label>
                    <span className="mb-1 block text-sm font-semibold">Cantidad de fechas</span>
                    <input type="number" min="1" value={totalDates} onChange={(event) => setTotalDates(event.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-3" />
                  </label>
                  <label>
                    <span className="mb-1 block text-sm font-semibold">Partidos por fecha</span>
                    <input type="number" min="1" value={matchesPerDate} onChange={(event) => setMatchesPerDate(event.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-3" />
                  </label>
                </div>
                <button type="button" disabled={busy || fixtureMatches.length > 0} onClick={generateAutomatic} className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#B4FF45] px-4 py-3 font-bold disabled:cursor-not-allowed disabled:opacity-50">
                  Generar fixture automático
                </button>
              </div>
            ) : (
              <div id="manual-fixture-form" className="mt-5 rounded-xl border border-slate-200 p-4">
                <h3 className="font-bold">Nuevo partido manual</h3>
                <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                  <label>
                    <span className="mb-1 block text-sm font-semibold">Fecha</span>
                    <input type="number" min="1" value={manualDate} onChange={(event) => setManualDate(event.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-3" />
                  </label>
                  <StyledSelect label="División" value={selectedDivision} onChange={setSelectedDivision} options={divisions.map((division) => ({ value: division, label: division }))} />
                  <StyledSelect label="Equipo local" value={manualLocal} onChange={setManualLocal} options={[{ value: '', label: 'Seleccionar' }, ...divisionTeams.map((team) => ({ value: team.id || '', label: team.name }))]} />
                  <StyledSelect label="Equipo visitante" value={manualVisitor} onChange={setManualVisitor} options={[{ value: '', label: 'Seleccionar' }, ...divisionTeams.map((team) => ({ value: team.id || '', label: team.name }))]} />
                  <label>
                    <span className="mb-1 block text-sm font-semibold">Horario</span>
                    <input type="time" value={manualTime} onChange={(event) => setManualTime(event.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-3" />
                  </label>
                </div>
                <button type="button" disabled={busy || lockedDates.has(Number(manualDate))} onClick={addManualMatch} className="mt-4 rounded-lg bg-[#B4FF45] px-4 py-3 font-bold disabled:opacity-50">
                  Agregar partido
                </button>
              </div>
            )}
          </>
        )}

        {error && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm font-semibold text-red-700">{error}</p>}
        {message && <p role="status" className="mt-4 rounded-lg bg-[#e9fbd0] p-3 text-sm font-semibold text-[#365e00]">{message}</p>}

        {fixtureDates.length > 0 && (
          <div className="mt-6 space-y-4">
            {fixtureDates.map((fixture) => {
              const dateNumber = fixture.date;
              const dateMatches = fixtureMatches.filter((match) => match.date === dateNumber);
              const isSaved = lockedDates.has(dateNumber);
              const fixtureDate = fixture.calendarDate ?? dateMatches[0]?.calendarDate ?? calendarDateForFixture(startDate, dateNumber);
              return (
                <article key={dateNumber} className="rounded-xl border border-slate-200 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="font-bold">Fecha {dateNumber}</h3>
                      {canManage && !isSaved ? (
                        <input
                          type="date"
                          value={fixtureDate ?? ""}
                          disabled={busy}
                          onChange={(event) => updateFixtureDate(fixture, event.target.value)}
                          className="mt-1 rounded-lg border border-slate-300 px-2 py-1 text-sm font-semibold text-[#4c8500] disabled:cursor-not-allowed disabled:bg-slate-100"
                        />
                      ) : (
                        <p className="text-sm font-semibold text-[#4c8500]">{calendarDateLabel(fixtureDate)}</p>
                      )}
                      <p className="text-sm text-slate-500">{dateMatches.length} partidos programados</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {canManage && (
                        <>
                          {!isSaved && <button type="button" disabled={busy} onClick={() => openManualMatch(dateNumber)} className="inline-flex items-center gap-2 rounded-lg border border-[#70b719] px-3 py-2 text-sm font-bold text-[#4c8500] hover:bg-[#e9fbd0] disabled:cursor-not-allowed disabled:opacity-50">
                            <Plus size={16} /> Agregar match
                          </button>}
                          <button type="button" disabled={busy} onClick={() => setFixtureSaved(dateNumber, !isSaved)} className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm font-bold hover:border-[#70b719] disabled:opacity-50">
                            {isSaved ? "Editar fixture" : "Guardar fixture"}
                          </button>
                        </>
                      )}
                      <button type="button" onClick={() => printFixture(dateNumber)} className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm font-bold hover:border-[#70b719]">
                        <FileDown size={16} /> Generar PDF
                      </button>
                      {canManage && !isSaved && (
                        <button type="button" disabled={busy} onClick={() => deleteFixture(dateNumber)} className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-sm font-bold text-red-600 hover:border-red-400 disabled:cursor-not-allowed disabled:opacity-50">
                          <Trash2 size={16} /> Eliminar fixture
                        </button>
                      )}
                    </div>
                  </div>
                  {isSaved && <p className="mt-3 rounded-lg bg-[#e9fbd0] px-3 py-2 text-sm font-semibold text-[#365e00]">Fixture guardado. Presiona Editar fixture para habilitar los cambios.</p>}
                  <div className="mt-4 divide-y divide-slate-100">
                    {dateMatches.length ? dateMatches.map((match) => (
                      <div key={match.id ?? `${match.local}-${match.visitor}`} className="grid gap-2 py-3 sm:grid-cols-[120px_1fr_auto_auto] sm:items-center">
                        <span className="text-sm font-semibold text-slate-500">{match.division}</span>
                        <span className="font-semibold">{match.local} <span className="px-2 text-slate-400">vs.</span> {match.visitor}</span>
                        {canManage && !isSaved ? (
                          <input
                            type="time"
                            value={match.time ?? ""}
                            disabled={isSaved}
                            onChange={(event) => {
                              const nextTime = event.target.value || undefined;
                              setFixtureMatches((current) =>
                                current.map((item) =>
                                  item.id === match.id
                                    ? { ...item, time: nextTime }
                                    : item,
                                ),
                              );
                            }}
                            onBlur={(event) => updateMatchTime(match, event.target.value)}
                            className="rounded-lg border border-slate-300 px-2 py-2 text-sm disabled:cursor-not-allowed disabled:bg-slate-100"
                          />
                        ) : (
                          <span className="text-sm text-slate-500">{timeLabel(match.time)}</span>
                        )}
                        {canManage && !isSaved && (
                          <button type="button" disabled={busy} onClick={() => deleteMatch(match)} className="inline-flex items-center justify-center gap-1 rounded-lg border border-red-200 px-2 py-2 text-sm font-bold text-red-600 hover:border-red-400 disabled:cursor-not-allowed disabled:opacity-50">
                            <Trash2 size={15} /> Eliminar
                          </button>
                        )}
                      </div>
                    )) : (
                      <p className="py-4 text-sm text-slate-500">No hay partidos programados en esta fecha.</p>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {printDate !== null && (
        <section className="hidden min-h-screen bg-white p-10 text-black print:block">
          <div className="flex items-start justify-between">
            <img src="/MarcaAthlonX/MarcaNegro.svg" alt="AthlonX" className="h-16 w-48 object-contain object-left" />
            <img src="/upr.png" alt="Organización" className="h-20 w-36 object-contain object-right" />
          </div>
          <h1 className="mt-8 text-center font-display text-3xl uppercase">Fixture del torneo</h1>
          <p className="mt-2 text-center text-lg">Fecha {printDate}</p>
          <div className="mt-10 grid grid-cols-3 gap-4">
            {divisions.map((division) => (
              <div key={division} className="text-center">
                <h2 className="text-sm font-black uppercase">{division}</h2>
                <div className="mt-2 border border-slate-300">
                  {teams.filter((team) => team.division === division).map((team) => <p key={team.id ?? team.name} className="border-b border-slate-300 p-2 last:border-b-0">{team.name}</p>)}
                </div>
              </div>
            ))}
          </div>
          <h2 className="mt-10 border-b-2 border-black pb-2 text-center font-display text-xl uppercase">Cronograma de partidos</h2>
          <table className="mt-5 w-full border-collapse text-sm">
            <thead><tr><th className="border-b border-slate-400 p-2 text-left">Partido</th><th className="border-b border-slate-400 p-2 text-left">Horario</th><th className="border-b border-slate-400 p-2 text-left">División</th><th className="border-b border-slate-400 p-2 text-left">Enfrentamiento</th></tr></thead>
            <tbody>{printableMatches.map((match, index) => <tr key={match.id ?? index}><td className="border-b border-slate-300 p-2">Partido {index + 1}</td><td className="border-b border-slate-300 p-2">{timeLabel(match.time)}</td><td className="border-b border-slate-300 p-2">{match.division}</td><td className="border-b border-slate-300 p-2 font-bold">{match.local} vs. {match.visitor}</td></tr>)}</tbody>
          </table>
        </section>
      )}
    </>
  );
}
