import { supabase } from '../../../../../../lib/supabase';
import { FixtureDate } from '../../_components/types';
import type { useFixturesState } from '../../_hooks/use-fixtures-state';
import type { createFixturesGenerate } from './generate';
import type { createFixturesManualMatch } from './manual-match';
import type { createFixturesMatchEdit } from './match-edit';
import type { createFixturesDeleteFixture } from './delete-fixture';

export function createFixturesSaveAndPrint(ctx: ReturnType<typeof useFixturesState> & ReturnType<typeof createFixturesGenerate> & ReturnType<typeof createFixturesManualMatch> & ReturnType<typeof createFixturesMatchEdit> & ReturnType<typeof createFixturesDeleteFixture>) {
  const { error, fixtureMatches, fixtureRecords, lockedDates, message, setBusy, setError, setFixtureMatches, setFixtureRecords, setManualDate, setMessage, setMode, setPrintDate, tournamentId } = ctx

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

  return {
    setFixtureSaved,
    updateFixtureDate,
    openManualMatch,
    printFixture,
  }
}
