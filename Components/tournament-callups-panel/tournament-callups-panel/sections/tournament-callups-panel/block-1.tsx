import { Clock3 } from 'lucide-react';
import type { TournamentcallupspanelVm } from '../../_hooks/tournament-callups-panel-vm';

export function TournamentcallupspanelBlock1({ vm }: { vm: TournamentcallupspanelVm }) {
  const { rule, loading, message, error, viewOnly, canManageDeadline } = vm
  return (
    <>
      <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-5 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-bold uppercase tracking-[.2em] text-[#b4ff45]">Listas de competencia</p>
                <h2 className="mt-2 font-display text-3xl uppercase">Convocatorias por fecha</h2>
                <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-400">
                  {canManageDeadline
                    ? 'Define el cierre exacto de cada jornada y consulta su estado.'
                    : viewOnly
                      ? 'Consulta el tiempo disponible para editar las listas de cada jornada.'
                      : 'Selecciona una fecha, división y prepara la lista de jugadores de tu equipo.'}
                </p>
              </div>
              {!viewOnly && !canManageDeadline && (
                <span className="inline-flex items-center gap-2 rounded-[5px] border border-[#31556b] px-3 py-2 text-xs font-bold text-slate-300">
                  <Clock3 size={14} />
                  Cierre: {rule.lock_hours_before} horas antes
                </span>
              )}
            </div>
      {loading && (
              <p className="rounded-[5px] border border-[#29485d] p-4 text-sm text-slate-400">
                Cargando convocatorias...
              </p>
            )}
      {message && (
              <p role="status" className="rounded-[5px] border border-[#b4ff45]/30 bg-[#b4ff45]/10 p-4 text-sm text-[#dfffba]">
                {message}
              </p>
            )}
      {error && (
              <p role="alert" className="rounded-[5px] border border-[#ff7d88]/40 bg-[#ff7d88]/10 p-4 text-sm text-[#ffb0b7]">
                {error}
              </p>
            )}
    </>
  )
}
