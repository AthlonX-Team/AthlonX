import { supabase } from '../../../../../../lib/supabase';
import { FixtureDate, FixtureMatch } from '../../_components/types';
import { buildAutomaticFixturePlan, calendarDateForFixture } from '../../_components/utils-2';
import type { useFixturesState } from '../../_hooks/use-fixtures-state';

export function createFixturesGenerate(ctx: ReturnType<typeof useFixturesState>) {
  const { error, fixtureMatches, fixtureRecords, matchesPerDate, message, setBusy, setError, setFixtureMatches, setFixtureRecords, setMessage, totalDates, tournamentId, startDate, teams, matches } = ctx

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

  return {
    generateAutomatic,
  }
}
