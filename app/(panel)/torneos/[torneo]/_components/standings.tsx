'use client'

import { Empty } from './empty';
import { FixtureMatch, Team } from './types';
import { buildStandings } from './utils';

export function Standings({
  teams,
  divisions,
  matches,
}: {
  teams: Team[];
  divisions: string[];
  matches: FixtureMatch[];
}) {
  const rows = buildStandings(teams, matches);
  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <h2 className="font-heading text-3xl font-black uppercase">
        Tabla de posiciones
      </h2>
      <div className="mt-5 flex gap-2 overflow-x-auto pb-1">
        {divisions.map((division, index) => (
          <span
            key={division}
            className={`whitespace-nowrap rounded-lg px-4 py-2 text-sm font-bold ${index === 0 ? "bg-[#081522] text-white" : "bg-slate-100 text-slate-500"}`}
          >
            {division}
          </span>
        ))}
      </div>
      <div className="mt-5 overflow-x-auto">
        <table className="w-full min-w-[680px] border-collapse text-sm">
          <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
            <tr>
              {[
                "Pos.",
                "Equipo",
                "PTS",
                "PJ",
                "G",
                "E",
                "P",
                "+PT",
                "-PT",
                "DIF",
              ].map((heading, index) => (
                <th
                  key={heading}
                  className={`px-3 py-3 ${index > 1 ? "text-center" : "text-left"} ${heading === "PTS" ? "bg-[#e9fbd0]" : ""}`}
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr
                key={row.team.id ?? `${row.team.division}-${row.team.name}`}
                className="border-b border-slate-100"
              >
                <td className="px-3 py-4 font-bold text-[#70b719]">
                  {index + 1}
                </td>
                <td className="px-3 py-4 font-semibold">{row.team.name}</td>
                {[row.points, row.played, row.wins, row.draws, row.losses, row.for, row.against, row.for - row.against].map((value, cell) => (
                  <td key={cell} className={`px-3 py-4 text-center ${cell === 0 ? "bg-[#f0f8e8] text-lg font-black text-[#4c8500]" : "text-slate-500"}`}>{value}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        {!teams.length && <Empty text="0 equipos registrados" />}
      </div>
    </article>
  );
}
