'use client'

import { normalizeFixtureRecesses } from '../_lib/fixture-helpers/schedule-order'
import type { FixtureListVm } from '../_hooks/fixture-list-vm'
import type { Tournament } from '../_lib/types'

// Hoja de impresión del fixture: una página por fecha, con equipos por división y cronograma.
export function FixturePrintSheet({ vm, tournament }: { vm: FixtureListVm; tournament: Tournament }) {
  const { printTarget, fixtureGroups, fixtureRecords, teams } = vm
  if (printTarget === null) return null
  return (
    <section className="fixture-print-document hidden bg-white p-8 text-black print:block">
      <div className="flex items-start justify-between">
        <img src="/MarcaAthlonX/MarcaNegro.svg" alt="AthlonX" className="h-16 w-48 object-contain object-left" />
        <img src="/upr.png" alt="Organización" className="h-20 w-36 object-contain object-right" />
      </div>
      <h1 className="mt-8 text-center font-display text-3xl uppercase">Fixture {tournament.name}</h1>
      {fixtureGroups
        .filter((fixture) => fixture.date === printTarget)
        .map((fixture) => {
          const divisionGroups = Array.from(new Map(fixture.matches.map((match) => [match.division_id, match.division_name || 'General'])).entries())
          const fixtureRecord = fixtureRecords.find((item) => item.date_number === fixture.date)
          const printRecesses = normalizeFixtureRecesses(fixtureRecord?.recesses, fixtureRecord?.id || `date-${fixture.date}`)
          return (
            <div key={fixture.date} className="mt-8">
              <p className="text-center text-xl font-bold">
                {tournament.modality?.name || 'Competencia'} · Fecha {fixture.date}
              </p>
              <p className="mt-1 text-center text-sm">
                {fixture.matches[0]?.calendar_date
                  ? new Date(`${fixture.matches[0].calendar_date}T00:00:00`).toLocaleDateString('es-PA', { day: 'numeric', month: 'long', year: 'numeric' })
                  : 'Fecha por definir'}
              </p>
              <div className="mt-6 grid grid-cols-3 gap-4">
                {divisionGroups.map(([divisionId, divisionName]) => {
                  const divisionTeams = teams.filter(
                    (team) => team.division_id === divisionId && fixture.matches.some((match) => match.local_team_id === team.id || match.visitor_team_id === team.id)
                  )
                  return (
                    <div key={divisionId} className="text-center">
                      <h2 className="text-xs font-black uppercase">{divisionName}</h2>
                      <div className="mt-2 border border-slate-300">
                        {divisionTeams.map((team) => (
                          <p key={team.id} className="border-b border-slate-300 p-2 text-sm last:border-b-0">
                            {team.name}
                          </p>
                        ))}
                      </div>
                    </div>
                  )
                })}
              </div>
              <h2 className="mt-6 border-b-2 border-slate-800 pb-2 text-center text-sm font-black uppercase">Cronograma de partidos</h2>
              <table className="mt-4 w-full border-collapse text-sm">
                <thead>
                  <tr className="border-b-2 border-slate-800 text-left">
                    <th className="p-2">Partido</th>
                    <th className="p-2">Horario</th>
                    <th className="p-2">División</th>
                    <th className="p-2">Enfrentamiento</th>
                  </tr>
                </thead>
                <tbody>
                  {fixture.matches.map((match, index) => (
                    <tr key={match.id} className="border-b border-slate-300">
                      <td className="p-2">Partido {index + 1}</td>
                      <td className="p-2">{match.scheduled_time ? match.scheduled_time.slice(0, 5) : 'Hora por definir'}</td>
                      <td className="p-2">{match.division_name || 'General'}</td>
                      <td className="p-2 font-bold">
                        {match.local_team_name} vs. {match.visitor_team_name}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {printRecesses
                .filter((recess) => recess.time)
                .map((recess) => (
                  <p key={recess.id} className="mt-4 text-center text-sm font-black uppercase">
                    Receso · {recess.time}
                  </p>
                ))}
            </div>
          )
        })}
    </section>
  )
}
