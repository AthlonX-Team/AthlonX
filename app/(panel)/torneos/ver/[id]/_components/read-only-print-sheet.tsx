'use client'

import { Match, Tournament } from '../_lib/types'

// Hoja de impresión de la consulta: una sección por fecha con cada partido y su horario.
export function ReadOnlyPrintSheet({ tournament, matches, printDates }: { tournament: Tournament; matches: Match[]; printDates: number[] }) {
  return (
    <section className="hidden min-h-screen bg-white p-10 text-black print:block">
      <div className="flex items-start justify-between">
        <img src="/MarcaAthlonX/MarcaNegro.svg" alt="AthlonX" className="h-16 w-48 object-contain object-left" />
        <img src="/upr.png" alt="Organización" className="h-20 w-36 object-contain object-right" />
      </div>
      <h1 className="mt-8 text-center font-display text-3xl uppercase">Fixture del torneo</h1>
      <p className="mt-2 text-center text-xl font-bold">{tournament.name}</p>
      {printDates.map((date) => {
        const printMatches = matches.filter((match) => match.date_number === date)
        const calendarDate = printMatches[0]?.calendar_date
        return (
          <div key={date} className="mt-8 break-inside-avoid">
            <div className="flex items-baseline justify-between border-b-2 border-slate-800 pb-2">
              <h2 className="text-xl font-black uppercase">Fecha {date}</h2>
              <p className="text-sm">
                {calendarDate
                  ? new Date(`${calendarDate}T00:00:00`).toLocaleDateString('es-PA', { day: 'numeric', month: 'long', year: 'numeric' })
                  : 'Fecha por definir'}
              </p>
            </div>
            <div className="mt-3 space-y-2">
              {printMatches.map((match) => (
                <div key={match.id} className="grid grid-cols-[120px_1fr_120px] gap-3 border-b border-slate-300 py-3 text-sm">
                  <span>{match.division_name || 'General'}</span>
                  <span className="font-bold">
                    {match.local_team_name} vs. {match.visitor_team_name}
                  </span>
                  <span className="text-right">{match.scheduled_time ? match.scheduled_time.slice(0, 5) : 'Hora por definir'}</span>
                </div>
              ))}
            </div>
          </div>
        )
      })}
    </section>
  )
}
