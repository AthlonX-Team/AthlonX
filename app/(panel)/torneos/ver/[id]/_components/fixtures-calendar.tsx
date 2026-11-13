'use client'

import type { FixturesVm } from '../_hooks/use-fixtures-section'
import { FixtureDateCard } from './fixture-date-card'

// Calendario de fixtures creados: una tarjeta por fecha, o un aviso si todavía no hay ninguno.
export function FixturesCalendar({ vm }: { vm: FixturesVm }) {
  const { fixtureMatches, fixtureGroups, tournament } = vm
  return (
    <section className="mt-6 rounded-[5px] border border-[#31556b] bg-[#07131e] p-4 sm:p-5">
      {fixtureMatches.length > 0 ? (
        <>
          <div className="border-b border-white/10 pb-4">
            <p className="text-xs font-bold uppercase tracking-[.2em] text-[#b4ff45]">Fixture creado</p>
            <h3 className="mt-1 font-display text-2xl uppercase">Calendario de partidos</h3>
            <p className="mt-1 text-sm text-slate-400">Edita cada fecha desde su propio contenedor.</p>
          </div>
          <div className="mt-5 space-y-5">
            {fixtureGroups.map((fixture) => (
              <FixtureDateCard key={fixture.date} vm={vm} fixture={fixture} startDate={tournament.start_date} />
            ))}
          </div>
        </>
      ) : (
        <div className="rounded-[5px] border border-dashed border-[#31556b] p-5 text-sm text-slate-400">Todavía no hay fixtures creados. Genera una fecha para comenzar.</div>
      )}
    </section>
  )
}
