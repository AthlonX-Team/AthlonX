'use client'

import { ReportMetric } from './report-metric';
import { ReportSection } from './report-section';
import { FixtureMatch, Tournament } from './types';

export function PrintableTournamentReport({
  tournament,
  divisions,
  matches,
}: {
  tournament: Tournament;
  divisions: string[];
  matches: FixtureMatch[];
}) {
  const completedMatches = matches.filter(
    (match) => match.status === "finished",
  ).length;
  const liveMatches = matches.filter((match) => match.status === "live").length;
  const scheduledMatches = matches.filter(
    (match) => match.status !== "finished" && match.status !== "live",
  ).length;
  const category = divisions.length === 1 ? divisions[0] : "Todas las divisiones";
  const reportDate = new Intl.DateTimeFormat("es-PA", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());
  const stats = tournament.reportStats;
  const hasIncidents =
    stats.yellowCards > 0 ||
    stats.redCards > 0 ||
    stats.injuries > 0 ||
    stats.concussions > 0;

  return (
    <section className="hidden min-h-screen bg-white p-10 text-black print:block">
      <div className="flex items-start justify-between">
        <img
          src="/MarcaAthlonX/MarcaNegro.svg"
          alt="AthlonX"
          className="h-16 w-48 object-contain object-left"
        />
        <img
          src="/upr.png"
          alt="Unión Panameña de Rugby"
          className="h-20 w-36 object-contain object-right"
        />
      </div>

      <header className="mt-8 border-b-2 border-black pb-5 text-center">
        <p className="text-sm font-bold uppercase tracking-[.2em]">
          Reporte oficial para la Unión Panameña de Rugby
        </p>
        <h1 className="mt-2 text-3xl font-black uppercase">
          {tournament.name}
        </h1>
        <p className="mt-2 text-sm">
          AthlonX · Rugby 7s · Temporada {tournament.season} · {reportDate}
        </p>
        <p className="mt-1 text-sm">Categoría: {category}</p>
      </header>

      <ReportSection title="1. Objetivo">
        <p>
          Presentar el estado deportivo y operativo del torneo, centralizando
          la información de equipos, partidos, resultados e incidencias para
          facilitar la supervisión de la Unión Panameña de Rugby.
        </p>
      </ReportSection>

      <ReportSection title="2. Estadísticas">
        <div className="grid grid-cols-3 gap-3">
          <ReportMetric label="Equipos" value={tournament.teams.length} />
          <ReportMetric label="Divisiones" value={divisions.length} />
          <ReportMetric label="Partidos" value={matches.length} />
          <ReportMetric label="Finalizados" value={completedMatches} />
          <ReportMetric label="En vivo" value={liveMatches} />
          <ReportMetric label="Pendientes" value={scheduledMatches} />
          <ReportMetric label="Tries" value={stats.tries} />
          <ReportMetric label="Conversiones" value={stats.conversions} />
        </div>
      </ReportSection>

      <ReportSection title="3. Incidencias">
        {hasIncidents ? (
          <ul className="grid grid-cols-2 gap-x-8 gap-y-2">
            <li>Tarjetas amarillas: {stats.yellowCards}</li>
            <li>Tarjetas rojas: {stats.redCards}</li>
            <li>Lesiones: {stats.injuries}</li>
            <li>Conmociones cerebrales: {stats.concussions}</li>
            <li>Cambios realizados: {stats.substitutions}</li>
          </ul>
        ) : (
          <p>No se registraron incidencias durante el período reportado.</p>
        )}
      </ReportSection>

      <ReportSection title="4. Objetivos logrados">
        <ul className="list-disc space-y-1 pl-5">
          <li>Registro de {tournament.teams.length} equipos participantes.</li>
          <li>Organización de {divisions.length} división o divisiones.</li>
          <li>Programación y seguimiento de {matches.length} partidos.</li>
          <li>Centralización de estadísticas e incidencias deportivas.</li>
          <li>Disponibilidad de información para supervisión institucional.</li>
        </ul>
      </ReportSection>

      <ReportSection title="5. Conclusión y veredicto sobre el sistema">
        <p>
          AthlonX permite centralizar la operación del torneo y consultar su
          información deportiva desde una sola plataforma. Con los datos
          registrados en esta fecha, el sistema cumple su objetivo principal
          de organizar equipos, fixtures, partidos y estadísticas. Se
          recomienda continuar validando la captura de incidencias y los
          resultados en tiempo real durante las siguientes fechas.
        </p>
      </ReportSection>
    </section>
  );
}
