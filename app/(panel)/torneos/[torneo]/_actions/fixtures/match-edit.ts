import { supabase } from '../../../../../../lib/supabase';
import { FixtureMatch } from '../../_components/types';
import type { useFixturesState } from '../../_hooks/use-fixtures-state';
import type { createFixturesGenerate } from './generate';
import type { createFixturesManualMatch } from './manual-match';

export function createFixturesMatchEdit(ctx: ReturnType<typeof useFixturesState> & ReturnType<typeof createFixturesGenerate> & ReturnType<typeof createFixturesManualMatch>) {
  const { error, lockedDates, message, setBusy, setError, setFixtureMatches, setFixtureRecords, setMessage, matches } = ctx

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

  return {
    updateMatchTime,
    deleteMatch,
  }
}
