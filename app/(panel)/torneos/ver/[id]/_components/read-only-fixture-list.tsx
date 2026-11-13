'use client'

import { FileDown } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Match, Tournament, TournamentTeam } from '../_lib/types'
import { ReadOnlyFixtureCard } from './read-only-fixture-card'
import { ReadOnlyPrintSheet } from './read-only-print-sheet'

export function ReadOnlyFixtureListSection({ tournament, teams, dates, matches }: { tournament: Tournament; teams: TournamentTeam[]; dates: number[]; matches: Match[] }) {
  const [draftDates, setDraftDates] = useState<Record<string, string>>({})
  const [draftTimes, setDraftTimes] = useState<Record<string, string>>({})
  const [draftPairs, setDraftPairs] = useState<Record<string, { localTeamId: string; visitorTeamId: string }>>({})
  const [printTarget, setPrintTarget] = useState<number | 'all' | null>(null)
  const datesSignature = dates.join(',')
  const fixtureSignature = matches
    .map((match) => `${match.id}:${match.calendar_date || ''}:${match.scheduled_time || ''}:${match.local_team_id}:${match.visitor_team_id}`)
    .join('|')

  useEffect(() => {
    setDraftDates(
      Object.fromEntries(dates.map((date) => [String(date), matches.find((match) => match.date_number === date)?.calendar_date || tournament.start_date || '']))
    )
    setDraftTimes(Object.fromEntries(matches.map((match) => [match.id, match.scheduled_time || ''])))
    setDraftPairs(Object.fromEntries(matches.map((match) => [match.id, { localTeamId: match.local_team_id, visitorTeamId: match.visitor_team_id }])))
  }, [datesSignature, fixtureSignature, tournament.start_date])

  useEffect(() => {
    const clearPrintTarget = () => setPrintTarget(null)
    window.addEventListener('afterprint', clearPrintTarget)
    return () => window.removeEventListener('afterprint', clearPrintTarget)
  }, [])

  const fixtureGroups = dates.map((date) => ({
    date,
    matches: matches.filter((match) => match.date_number === date),
    calendarDate: draftDates[String(date)] || '',
  }))
  const printDates = printTarget === 'all' ? dates : typeof printTarget === 'number' ? [printTarget] : []

  function printFixture(target: number | 'all') {
    setPrintTarget(target)
    window.setTimeout(() => window.print(), 0)
  }

  return (
    <>
      <section className="pt-6 print:hidden">
        <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-5 sm:flex-row sm:items-start">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.2em] text-[#b4ff45]">Consulta</p>
            <h2 className="mt-2 font-display text-3xl uppercase">Fixtures</h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">Consulta las fechas y los partidos creados para este torneo.</p>
          </div>
          {matches.length > 0 && (
            <button
              type="button"
              onClick={() => printFixture('all')}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-[5px] border border-[#31556b] px-4 py-3 text-sm font-bold text-slate-200 hover:border-[#b4ff45]"
            >
              <FileDown size={17} />
              Generar PDF
            </button>
          )}
        </div>
        {!matches.length && (
          <div className="mt-6 rounded-[5px] border border-dashed border-[#31556b] bg-[#07131e] p-6 text-sm text-slate-400">Todavía no hay fixtures creados.</div>
        )}
        <div className="mt-6 space-y-5">
          {fixtureGroups.map((fixture) => (
            <ReadOnlyFixtureCard key={fixture.date} fixture={fixture} onPrint={(date) => printFixture(date)} />
          ))}
        </div>
      </section>
      {printTarget !== null && <ReadOnlyPrintSheet tournament={tournament} matches={matches} printDates={printDates} />}
    </>
  )
}
