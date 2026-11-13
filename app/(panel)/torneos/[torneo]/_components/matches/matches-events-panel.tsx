import type { MatchesVm } from '../../_hooks/matches-vm'

export function MatchesEventsPanel({ vm }: { vm: MatchesVm }) {
  const { away, awayTeamId, events, home, homeTeamId, substitutions } = vm
  return (
    <>
      <div className="mt-6 overflow-hidden rounded-xl border border-white/10">
        <div className="bg-[#10283a] p-3 text-center font-heading uppercase tracking-[.25em] text-slate-300">Estadísticas</div>
        <div className="grid grid-cols-[1fr_1.5fr_1fr] bg-[#142332] px-4 py-3 text-center text-sm font-bold">
          <span>{home}</span>
          <span></span>
          <span>{away}</span>
        </div>
        {(
          [
            ['try', 'Tries'],
            ['conversion', 'Conversiones'],
            ['yellow_card', 'Tarjetas amarillas'],
            ['red_card', 'Tarjetas rojas'],
            ['injured', 'Lesiones'],
            ['concussion', 'Conmociones'],
          ] as const
        ).map(([key, label]) => (
          <div key={key} className="grid grid-cols-[1fr_1.5fr_1fr] border-t border-white/10 px-4 py-3 text-center">
            <span>{events.home[key]}</span>
            <span className="text-slate-400">{label}</span>
            <span>{events.away[key]}</span>
          </div>
        ))}
        <div className="grid grid-cols-[1fr_1.5fr_1fr] border-t border-white/10 px-4 py-3 text-center">
          <span>{substitutions.filter((item) => item.teamId === homeTeamId).length}</span>
          <span className="text-slate-400">Cambios</span>
          <span>{substitutions.filter((item) => item.teamId === awayTeamId).length}</span>
        </div>
      </div>
    </>
  )
}
