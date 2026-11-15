import { Clock3 } from 'lucide-react'
import type { TournamentcallupspanelVm } from '../../_hooks/tournament-callups-panel-vm'

export function TournamentcallupspanelBlock1({ vm }: { vm: TournamentcallupspanelVm }) {
  const { rule, loading, message, error, viewOnly, canManageDeadline } = vm
  return (
    <>
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--ax-line)] pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-[.2em] text-[var(--ax-accent-text)]">Listas de competencia</p>
          <h2 className="mt-2 font-display text-3xl uppercase">Convocatorias por fecha</h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-[var(--ax-muted)]">
            {canManageDeadline
              ? 'Define el cierre exacto de cada jornada y consulta su estado.'
              : viewOnly
                ? 'Consulta el tiempo disponible para editar las listas de cada jornada.'
                : 'Selecciona una fecha, división y prepara la lista de jugadores de tu equipo.'}
          </p>
        </div>
        {!viewOnly && !canManageDeadline && (
          <span className="inline-flex items-center gap-2 rounded-[5px] border border-[var(--ax-line-strong)] px-3 py-2 text-xs font-bold text-[var(--ax-text-secondary)]">
            <Clock3 size={14} />
            Cierre: {rule.lock_hours_before} horas antes
          </span>
        )}
      </div>
      {loading && <p className="rounded-[5px] border border-[var(--ax-line)] p-4 text-sm text-[var(--ax-muted)]">Cargando convocatorias...</p>}
      {message && (
        <p role="status" className="rounded-[5px] border border-[var(--ax-accent-line)] bg-[var(--ax-accent-soft)] p-4 text-sm text-[var(--ax-accent-text)]">
          {message}
        </p>
      )}
      {error && (
        <p role="alert" className="rounded-[5px] border border-[var(--ax-danger-line)] bg-[var(--ax-danger-soft)] p-4 text-sm text-[var(--ax-danger-text)]">
          {error}
        </p>
      )}
    </>
  )
}
