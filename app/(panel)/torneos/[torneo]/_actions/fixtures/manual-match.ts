import { supabase } from '../../../../../../lib/supabase';
import { calendarDateForFixture } from '../../_components/utils-2';
import type { useFixturesState } from '../../_hooks/use-fixtures-state';
import type { createFixturesGenerate } from './generate';

export function createFixturesManualMatch(ctx: ReturnType<typeof useFixturesState> & ReturnType<typeof createFixturesGenerate>) {
  const { divisionTeams, error, fixtureMatches, lockedDates, manualDate, manualLocal, manualTime, manualVisitor, message, selectedDivision, setBusy, setError, setFixtureMatches, setMessage, tournamentId, startDate, matches } = ctx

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

  return {
    addManualMatch,
  }
}
