import { timeLabel } from '../utils'
import type { FixturesVm } from '../../_hooks/fixtures-vm'

export function FixturesPrintModal({ vm }: { vm: FixturesVm }) {
  const { divisions, printDate, printableMatches, teams } = vm
  return (
    <>
      {printDate !== null && (
        <section className="hidden min-h-screen bg-white p-10 text-black print:block">
          <div className="flex items-start justify-between">
            <img src="/MarcaAthlonX/MarcaNegro.svg" alt="AthlonX" className="h-16 w-48 object-contain object-left" />
            <img src="/upr.png" alt="Organización" className="h-20 w-36 object-contain object-right" />
          </div>
          <h1 className="mt-8 text-center font-display text-3xl uppercase">Fixture del torneo</h1>
          <p className="mt-2 text-center text-lg">Fecha {printDate}</p>
          <div className="mt-10 grid grid-cols-3 gap-4">
            {divisions.map((division) => (
              <div key={division} className="text-center">
                <h2 className="text-sm font-black uppercase">{division}</h2>
                <div className="mt-2 border border-slate-300">
                  {teams
                    .filter((team) => team.division === division)
                    .map((team) => (
                      <p key={team.id ?? team.name} className="border-b border-slate-300 p-2 last:border-b-0">
                        {team.name}
                      </p>
                    ))}
                </div>
              </div>
            ))}
          </div>
          <h2 className="mt-10 border-b-2 border-black pb-2 text-center font-display text-xl uppercase">Cronograma de partidos</h2>
          <table className="mt-5 w-full border-collapse text-sm">
            <thead>
              <tr>
                <th className="border-b border-slate-400 p-2 text-left">Partido</th>
                <th className="border-b border-slate-400 p-2 text-left">Horario</th>
                <th className="border-b border-slate-400 p-2 text-left">División</th>
                <th className="border-b border-slate-400 p-2 text-left">Enfrentamiento</th>
              </tr>
            </thead>
            <tbody>
              {printableMatches.map((match, index) => (
                <tr key={match.id ?? index}>
                  <td className="border-b border-slate-300 p-2">Partido {index + 1}</td>
                  <td className="border-b border-slate-300 p-2">{timeLabel(match.time)}</td>
                  <td className="border-b border-slate-300 p-2">{match.division}</td>
                  <td className="border-b border-slate-300 p-2 font-bold">
                    {match.local} vs. {match.visitor}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </>
  )
}
