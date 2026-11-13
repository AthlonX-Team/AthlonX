import { supabase } from '../../../../../../lib/supabase';
import type { useFixturesState } from '../../_hooks/use-fixtures-state';
import type { createFixturesGenerate } from './generate';
import type { createFixturesManualMatch } from './manual-match';
import type { createFixturesMatchEdit } from './match-edit';

export function createFixturesDeleteFixture(ctx: ReturnType<typeof useFixturesState> & ReturnType<typeof createFixturesGenerate> & ReturnType<typeof createFixturesManualMatch> & ReturnType<typeof createFixturesMatchEdit>) {
  const { error, fixtureMatches, fixtureRecords, lockedDates, message, setBusy, setError, setFixtureMatches, setFixtureRecords, setMessage, tournamentId, matches } = ctx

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

  return {
    deleteFixture,
  }
}
