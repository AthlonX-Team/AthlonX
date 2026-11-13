'use client'

import { Badge, Segment } from '../../../mi-equipo/ui'
import { AttendancePoll } from '../../../calendario/attendance-poll'
import { RESPUESTAS, cuando } from '../utils'
import type { TeamSessionsVm } from './use-team-sessions'

// Tarjeta del próximo entrenamiento: asistencia y encuesta del calendario.
export function TeamSessionNext({ vm }: { vm: TeamSessionsVm }) {
  const proximo = vm.datos?.proximo
  if (!proximo) return null
  return (
    <div className="grid gap-3 rounded-[12px] border border-[var(--ax-line)] bg-[var(--ax-surface-sunken)] p-4">
      <p className="text-[11px] font-bold uppercase tracking-[.12em] text-[var(--ax-accent-text)]">Próximo entrenamiento</p>
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone="success">{cuando(proximo.inicia)}</Badge>
      </div>
      <div>
        <p className="text-base font-semibold text-[var(--ax-text)]">{proximo.title}</p>
        {proximo.location && <p className="text-xs text-[var(--ax-muted)]">{proximo.location}</p>}
      </div>
      <p className="text-xs font-semibold text-[var(--ax-text-secondary)]">¿Vas a asistir?</p>
      <div className="flex flex-wrap gap-2">
        {RESPUESTAS.map((r) => (
          <Segment key={r.valor} active={proximo.mi_respuesta === r.valor} label={r.etiqueta} onClick={() => void vm.responder(proximo.id, r.valor)} />
        ))}
      </div>

      {/* Misma encuesta que en el calendario, para no tener dos versiones. */}
      {vm.encuesta && vm.encuesta.total > 0 && (
        <div className="mt-1 border-t border-[var(--ax-line)] pt-3">
          <AttendancePoll encuesta={vm.encuesta} miRespuesta={proximo.mi_respuesta} compacto />
        </div>
      )}
    </div>
  )
}
