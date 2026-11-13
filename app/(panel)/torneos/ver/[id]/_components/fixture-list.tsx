'use client'

import { FileDown } from 'lucide-react'
import { axBtnGhost } from './ax-classes'
import { createFixtureDerived } from '../_actions/fixture-list-derived'
import { createFixtureRecessActions } from '../_actions/fixture-match-actions'
import { createFixtureDateActions } from '../_actions/fixture-date-actions'
import { createFixturePrint } from '../_actions/fixture-print'
import { useFixtureListState } from '../_hooks/use-fixture-list-state'
import { Match, Tournament, TournamentTeam } from '../_lib/types'
import { FixtureListDateCard } from './fixture-list-date-card'
import { FixturePrintSheet } from './fixture-print-sheet'

export function FixtureListSection({ tournament, teams, dates, matches }: { tournament: Tournament; teams: TournamentTeam[]; dates: number[]; matches: Match[] }) {
  const estado = useFixtureListState({ tournament, teams, dates, matches })
  const r0 = createFixtureDerived({ ...estado })
  const r1 = createFixtureRecessActions({ ...estado, ...r0 })
  const r2 = createFixtureDateActions({ ...estado, ...r0, ...r1 })
  const r3 = createFixturePrint({ ...estado, ...r0, ...r1, ...r2 })
  const todo = { ...estado, ...r0, ...r1, ...r2, ...r3 }
  const { message, setActiveDate, setEditingDate, fixtureDateNumbers, shownDate, fixtureGroups, printFixture } = todo

  return (
    <>
      <div className="ax-v2 pt-6 print:hidden">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[.12em] text-[var(--ax-accent-text)]">Consulta</p>
          <h2 className="mt-2 font-display text-3xl uppercase leading-none tracking-[.02em] text-[var(--ax-text)]">Fixtures</h2>
          <p className="mt-2 max-w-2xl text-[13px] leading-6 text-[var(--ax-muted)]">
            Edita partidos, horarios, fechas y recesos. Los cambios se guardan directamente en Supabase.
          </p>
        </div>
        {!fixtureDateNumbers.length && (
          <div className="mt-6 rounded-[14px] border border-dashed border-[var(--ax-line-strong)] bg-[var(--ax-surface)] p-6 text-sm text-[var(--ax-muted)]">
            Todavía no hay fixtures creados.
          </div>
        )}
        {shownDate !== null && (
          <>
            <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap gap-2">
                {fixtureDateNumbers.map((date) => (
                  <button
                    key={date}
                    type="button"
                    onClick={() => {
                      setActiveDate(date)
                      setEditingDate(null)
                    }}
                    className={`inline-flex h-9 cursor-pointer items-center rounded-[10px] border px-3.5 text-[13px] font-bold transition ${
                      date === shownDate
                        ? 'border-[var(--ax-accent)] bg-[var(--ax-accent)] text-[var(--ax-on-accent)]'
                        : 'border-[var(--ax-line)] bg-[var(--ax-surface)] text-[var(--ax-text-secondary)] hover:border-[var(--ax-accent-line)]'
                    }`}
                  >
                    Fecha {date}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => printFixture(shownDate, false)} className={axBtnGhost}>
                  <FileDown size={15} />
                  PDF sin plantillas
                </button>
                <button type="button" onClick={() => printFixture(shownDate, true)} className={axBtnGhost}>
                  <FileDown size={15} />
                  PDF con plantillas
                </button>
              </div>
            </div>
            {fixtureGroups
              .filter((fixture) => fixture.date === shownDate)
              .map((fixture) => (
                <FixtureListDateCard key={fixture.date} vm={todo} tournament={tournament} fixture={fixture} />
              ))}
          </>
        )}
        {message && (
          <p role="status" className="mt-4 rounded-[10px] border border-[var(--ax-accent-line)] bg-[var(--ax-accent)]/10 p-4 text-sm text-[var(--ax-accent-text)]">
            {message}
          </p>
        )}
      </div>
      <FixturePrintSheet vm={todo} tournament={tournament} />
    </>
  )
}
