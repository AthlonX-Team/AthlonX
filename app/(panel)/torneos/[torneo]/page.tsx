'use client'

import { ArrowLeft, FileDown } from 'lucide-react';
import { Fixtures } from './_components/fixtures';
import { Matches } from './_components/matches';
import { Players } from './_components/players';
import { PrintableTournamentReport } from './_components/printable-tournament-report';
import { Scores } from './_components/scores';
import { Summary } from './_components/summary';
import { Teams } from './_components/teams';
import { useTournamentRoute } from './_hooks/use-tournament-route';
import { buildRouteView } from './_lib/route-view';

export default function TournamentPage() {
  const { params, router, tournament, setTournament, section, setSection, role, setRole, currentUserId, setCurrentUserId, notice, setNotice, printReport, setPrintReport, divisions } = useTournamentRoute()

  if (!tournament) return <main className="min-h-screen bg-[#f4f6f8] p-10">Cargando torneo...</main>;
  const { teamNames, matches, visibleTournament, canManageTournament, stats } = buildRouteView({ tournament, currentUserId, divisions });
  return (
    <>
      <main className={`min-h-screen bg-[#f4f6f8] px-5 py-8 text-[#17212b] lg:pl-72 lg:pr-10 ${printReport ? "print:hidden" : ""}`}>
      <div className="mx-auto max-w-7xl">
        <button
          type="button"
          onClick={() => router.push("/torneos")}
          className="mb-5 inline-flex items-center gap-2 font-semibold text-[#4c8500] print:hidden"
        >
          <ArrowLeft size={18} /> Volver a torneos
        </button>
        <header className="rounded-2xl bg-[#081522] p-6 text-white shadow-sm md:p-10 print:hidden">
          <p className="font-heading text-sm uppercase tracking-[.2em] text-[#B4FF45]">
            Vista pública del torneo
          </p>
          <h1 className="mt-2 font-display text-4xl uppercase md:text-6xl">
            {tournament.name}
          </h1>
          <p className="mt-4 text-slate-300">
            Temporada {tournament.season} ·{" "}
            {tournament.status === "finished" ? "Finalizado" : "Publicado"}
          </p>
          <nav className="mt-6 flex flex-wrap gap-2">
            {[
              "Resumen",
              "Equipos",
              "Jugadores",
              "Partidos",
              "Puntajes",
              "Fixtures",
            ].map(
              (item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setSection(item)}
                  className={`rounded-full border px-4 py-2 font-bold ${section === item ? "border-[#B4FF45] bg-[#B4FF45] text-[#081522]" : "border-white/20"}`}
                >
                  {item}
                </button>
              ),
            )}
          </nav>
        </header>
        {section === "Resumen" && <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map(([title, value]) => (
            <div
              key={String(title)}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <p className="text-sm text-slate-500">{title}</p>
              <p className="mt-2 text-3xl font-black">{value}</p>
            </div>
          ))}
        </div>}
        {section === "Resumen" && (
          <div className="mt-6 flex justify-end print:hidden">
            <button
              type="button"
              onClick={() => {
                setPrintReport(true);
                window.setTimeout(() => window.print(), 0);
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-[#081522] px-4 py-3 font-bold text-white hover:bg-[#172b3b]"
            >
              <FileDown size={17} /> Generar reporte U.P.R.
            </button>
          </div>
        )}
        {section === "Resumen" && (
          <Summary tournament={visibleTournament} divisions={divisions} />
        )}
        {section === "Equipos" && (
          <Teams
            tournamentId={tournament.id}
            teams={tournament.teams}
            divisions={tournament.divisionRows}
            location={tournament.location}
            canManage={canManageTournament}
            onTeamAdded={(team) => setTournament((current) => current ? { ...current, teams: [...current.teams, team] } : current)}
            onTeamRemoved={(teamId) => setTournament((current) => current ? { ...current, teams: current.teams.filter((team) => team.id !== teamId) } : current)}
            onDivisionAdded={(division) => setTournament((current) => current ? { ...current, divisionRows: [...current.divisionRows, division] } : current)}
            onDivisionRemoved={(divisionId) => setTournament((current) => current ? { ...current, divisionRows: current.divisionRows.filter((division) => division.id !== divisionId) } : current)}
          />
        )}
        {section === "Jugadores" && (
          <Players
            teams={tournament.teams}
            fixtureDates={tournament.fixtureDates}
            initialPlayers={tournament.players}
            canManage={canManageTournament}
          />
        )}
        {section === "Partidos" && (
          <Matches
            matches={matches}
            players={tournament.players}
            canManage={canManageTournament}
          />
        )}
        {section === "Puntajes" && (
          <Scores teams={tournament.teams} divisions={divisions} matches={matches} />
        )}
        {section === "Fixtures" && (
          <Fixtures
            tournamentId={tournament.id}
            startDate={tournament.startDate}
            teams={tournament.teams}
            divisions={divisions}
            matches={matches}
            fixtureDates={tournament.fixtureDates}
            canManage={canManageTournament}
          />
        )}
      </div>
      </main>
      {printReport && (
        <PrintableTournamentReport
          tournament={tournament}
          divisions={divisions}
          matches={matches}
        />
      )}
    </>
  );
}
