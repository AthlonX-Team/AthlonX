'use client'

import { StyledSelect } from '../../../../../Components/styled-select'
import { Empty } from './empty'
import { Standings } from './standings'
import { FixtureMatch, Team } from './types'
import { buildStandings } from './utils'

export function Scores({ teams, divisions, matches }: { teams: Team[]; divisions: string[]; matches: FixtureMatch[] }) {
  const standings = buildStandings(teams, matches)
  const completedMatches = matches.filter((match) => match.status === 'finished')

  return (
    <div className="mt-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <p className="font-heading text-sm uppercase tracking-[.2em] text-[#70b719]">Seguimiento de la competencia</p>
        <h1 className="font-display text-4xl uppercase sm:text-5xl">Puntajes</h1>
        <div className="mt-3 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <p className="text-slate-500">Consulta la clasificación, resultados recientes y líderes de la liga.</p>
          <StyledSelect
            label="Filtrar fechas"
            value="all"
            onChange={() => undefined}
            options={[{ value: 'all', label: 'Todas las fechas' }, ...Array.from(new Set(teams.map((team) => team.division))).map((division) => ({ value: division, label: division }))]}
            variant="light"
          />
        </div>
      </section>
      <section className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(300px,.8fr)]">
        <Standings teams={teams} divisions={divisions} matches={matches} />
        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="font-display text-3xl uppercase">Líderes</h2>
          <p className="mt-1 text-slate-500">Destacados del torneo.</p>
          <div className="mt-5 space-y-3">
            {[
              ['Mejor ataque', standings[0]?.team.name || 'Sin resultados', `${standings[0]?.for ?? 0} puntos a favor`, 'bg-[#e9fbd0]'],
              ['Mejor diferencia', standings[0]?.team.name || 'Sin resultados', `${(standings[0]?.for ?? 0) - (standings[0]?.against ?? 0)} diferencia`, 'bg-[#eef3ff]'],
              ['Partidos finalizados', String(completedMatches.length), 'resultados registrados', 'bg-[#fff3d9]'],
            ].map(([title, name, value, color]) => (
              <div key={title} className={`rounded-xl p-4 ${color}`}>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">{title}</p>
                <p className="mt-1 text-lg font-bold">{name}</p>
                <p className="text-sm text-slate-600">{value}</p>
              </div>
            ))}
          </div>
        </article>
      </section>
      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <h2 className="font-display text-3xl uppercase">Resultados recientes</h2>
        <p className="mt-1 text-slate-500">Partidos finalizados por fecha.</p>
        {completedMatches.length ? (
          completedMatches.slice(0, 8).map((match) => (
            <div key={match.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 py-3 text-sm">
              <span>
                Fecha {match.date} · {match.division}
              </span>
              <strong>
                {match.local} {match.localScore ?? 0} - {match.visitorScore ?? 0} {match.visitor}
              </strong>
            </div>
          ))
        ) : (
          <Empty text="No hay resultados registrados" />
        )}
      </section>
    </div>
  )
}
