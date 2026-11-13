
import type { PlayersVm } from '../../_hooks/players-vm';

export function PlayersRosterHeader({ vm }: { vm: PlayersVm }) {
  const { canManage, roster, selectedDate, selectedTeam } = vm
  return (
    <>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-heading text-2xl font-black uppercase">
              {selectedTeam?.name ?? "Equipo"}
            </h3>
            <p className="text-sm text-slate-500">
              Fecha {selectedDate?.date ?? ""} · {roster.length} jugadores registrados
            </p>
          </div>
          {!canManage && (
            <span className="rounded-full bg-slate-200 px-3 py-1 text-xs font-bold text-slate-600">
              Solo lectura
            </span>
          )}
        </div>
    </>
  )
}
