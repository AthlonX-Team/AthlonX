'use client'

import { Check, FileDown } from 'lucide-react'
import type { LegacyFixturesVm } from '../_hooks/use-legacy-fixtures-section'

// Calendario de fixtures guardados: fechas, horarios y enfrentamientos editables si se puede gestionar.
export function LegacyFixturesCalendar({ vm }: { vm: LegacyFixturesVm }) {
  const { fixtureMatches, canManage, hasDraftChanges, saveFixtureChanges, fixtureGroups, setDraftDates, printFixture, draftPairs, setDraftPairs, teams, draftTimes, setDraftTimes } = vm
  if (!fixtureMatches.length) {
    return (
      <div className="mt-6 rounded-[5px] border border-dashed border-[#31556b] bg-[#07131e] p-5 text-sm text-slate-400">
        Todavía no hay fixtures creados. Cuando confirmes la generación, aparecerán aquí automáticamente.
      </div>
    )
  }
  return (
    <section className="mt-6 rounded-[5px] border border-[#31556b] bg-[#07131e] p-4 sm:p-5">
      <div className="flex flex-col justify-between gap-3 border-b border-white/10 pb-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-[.2em] text-[#b4ff45]">Fixture creado</p>
          <h3 className="mt-1 font-display text-2xl uppercase">Calendario de partidos</h3>
          <p className="mt-1 text-sm text-slate-400">Aquí puedes revisar y editar las fechas, horarios y enfrentamientos guardados.</p>
        </div>
        {canManage && hasDraftChanges && (
          <button type="button" onClick={saveFixtureChanges} className="inline-flex items-center justify-center gap-2 rounded-[5px] bg-[#b4ff45] px-4 py-3 text-sm font-bold text-[#07131e]">
            <Check size={17} />
            Guardar cambios
          </button>
        )}
      </div>
      <div className="mt-5 space-y-5">
        {fixtureGroups.map((fixture) => (
          <article key={fixture.date} className="rounded-[5px] border border-[#29485d] bg-[#0b1d2c] p-4">
            <div className="flex flex-col justify-between gap-3 border-b border-white/10 pb-3 sm:flex-row sm:items-start">
              <div>
                <p className="text-xs font-bold uppercase tracking-[.2em] text-[#b4ff45]">Fecha {fixture.date}</p>
                {canManage ? (
                  <input
                    type="date"
                    value={fixture.calendarDate}
                    onChange={(event) => setDraftDates((current) => ({ ...current, [String(fixture.date)]: event.target.value }))}
                    className="mt-2 rounded-[5px] border border-[#31556b] bg-[#07131e] px-3 py-2 text-sm text-slate-200 outline-none focus:border-[#b4ff45]"
                  />
                ) : (
                  <p className="mt-2 text-sm text-slate-300">
                    {fixture.calendarDate
                      ? new Date(`${fixture.calendarDate}T00:00:00`).toLocaleDateString('es-PA', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
                      : 'Fecha por definir'}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => printFixture(fixture.date)}
                className="inline-flex items-center justify-center gap-2 rounded-[5px] border border-[#31556b] px-3 py-2 text-xs font-bold text-slate-200 hover:border-[#b4ff45]"
              >
                <FileDown size={15} />
                Generar PDF
              </button>
            </div>
            <div className="mt-3 divide-y divide-white/10">
              {fixture.matches.map((match) => {
                const pair = draftPairs[match.id] || { localTeamId: match.local_team_id, visitorTeamId: match.visitor_team_id }
                const divisionOptions = Array.from(
                  new Map(teams.filter((team) => team.division_id === teams.find((item) => item.id === match.local_team_id)?.division_id).map((team) => [team.id, team])).values()
                )
                return (
                  <div key={match.id} className="grid gap-3 py-3 sm:grid-cols-[120px_1fr_140px] sm:items-center">
                    <span className="text-xs font-bold uppercase tracking-wide text-slate-500">{match.division_name || 'General'}</span>
                    {canManage ? (
                      <div className="grid gap-2 sm:grid-cols-2">
                        <select
                          value={pair.localTeamId}
                          onChange={(event) => setDraftPairs((current) => ({ ...current, [match.id]: { ...pair, localTeamId: event.target.value } }))}
                          className="rounded-[5px] border border-[#31556b] bg-[#07131e] px-2 py-2 text-sm text-slate-200 outline-none focus:border-[#b4ff45]"
                        >
                          <option value="">Local</option>
                          {divisionOptions.map((team) => (
                            <option key={`local-${match.id}-${team.id}`} value={team.id}>
                              {team.name}
                            </option>
                          ))}
                        </select>
                        <select
                          value={pair.visitorTeamId}
                          onChange={(event) => setDraftPairs((current) => ({ ...current, [match.id]: { ...pair, visitorTeamId: event.target.value } }))}
                          className="rounded-[5px] border border-[#31556b] bg-[#07131e] px-2 py-2 text-sm text-slate-200 outline-none focus:border-[#b4ff45]"
                        >
                          <option value="">Visitante</option>
                          {divisionOptions
                            .filter((team) => team.id !== pair.localTeamId)
                            .map((team) => (
                              <option key={`visitor-${match.id}-${team.id}`} value={team.id}>
                                {team.name}
                              </option>
                            ))}
                        </select>
                      </div>
                    ) : (
                      <div className="font-semibold text-slate-100">
                        <span>{match.local_team_name}</span>
                        <span className="px-2 text-slate-500">vs.</span>
                        <span>{match.visitor_team_name}</span>
                      </div>
                    )}
                    {canManage ? (
                      <input
                        type="time"
                        value={draftTimes[match.id] ?? ''}
                        onChange={(event) => setDraftTimes((current) => ({ ...current, [match.id]: event.target.value }))}
                        className="rounded-[5px] border border-[#31556b] bg-[#07131e] px-3 py-2 text-sm text-slate-200 outline-none focus:border-[#b4ff45]"
                      />
                    ) : (
                      <span className="text-sm text-slate-400">{match.scheduled_time ? match.scheduled_time.slice(0, 5) : 'Hora por definir'}</span>
                    )}
                  </div>
                )
              })}
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
