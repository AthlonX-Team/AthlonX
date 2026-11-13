'use client'

import { FileDown } from 'lucide-react'
import { Match } from '../_lib/types'

type FixtureGroup = { date: number; matches: Match[]; calendarDate: string }

// Tarjeta de una fecha en modo consulta: horario y enfrentamientos, con PDF de esa fecha.
export function ReadOnlyFixtureCard({ fixture, onPrint }: { fixture: FixtureGroup; onPrint: (date: number) => void }) {
  const courts = Array.from(new Set(fixture.matches.map((match) => match.court_number).filter(Boolean)))
  return (
    <article className="rounded-[5px] border border-[#31556b] bg-[#07131e] p-4 sm:p-5">
      <div className="flex flex-col justify-between gap-3 border-b border-white/10 pb-4 sm:flex-row sm:items-start">
        <div>
          <p className="text-xs font-bold uppercase tracking-[.2em] text-[#b4ff45]">Fecha {fixture.date}</p>
          <p className="mt-2 text-sm capitalize text-slate-300">
            {fixture.calendarDate
              ? new Date(`${fixture.calendarDate}T00:00:00`).toLocaleDateString('es-PA', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
              : 'Fecha por definir'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onPrint(fixture.date)}
            data-viewer-fixture="true"
            className="inline-flex items-center justify-center gap-2 rounded-[5px] border border-[#31556b] px-3 py-2 text-xs font-bold text-slate-200 hover:border-[#b4ff45]"
          >
            <FileDown size={15} />
            Generar PDF
          </button>
        </div>
      </div>
      {courts.length > 1 && (
        <div className="mb-2 flex flex-wrap gap-2 text-xs text-slate-400">
          {courts.map((court) => (
            <span key={court} className="rounded border border-[#31556b] px-2 py-1">
              Cancha {court}
            </span>
          ))}
        </div>
      )}
      <div className="mt-3 divide-y divide-white/10">
        {fixture.matches.map((match) => (
          <div key={match.id} className="grid gap-3 py-4 sm:grid-cols-[120px_1fr_140px] sm:items-center">
            <span className="text-xs font-bold uppercase tracking-wide text-slate-500">{match.division_name || 'General'}</span>
            <div className="font-semibold text-slate-100">
              <span>{match.local_team_name}</span>
              <span className="px-2 text-slate-500">vs.</span>
              <span>{match.visitor_team_name}</span>
            </div>
            <span className="text-sm text-slate-400">{match.scheduled_time ? match.scheduled_time.slice(0, 5) : 'Hora por definir'}</span>
          </div>
        ))}
      </div>
    </article>
  )
}
