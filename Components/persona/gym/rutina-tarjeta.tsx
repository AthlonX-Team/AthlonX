'use client'

import { Pencil, Trash2 } from 'lucide-react'
import { GRUPO_LABEL, imagenEjercicio, type Rutina } from '../../../lib/exercises'
import { Badge, Button } from '../../mi-equipo/ui'

// Número de ejercicios y grupos distintos de una rutina.
export function resumenRutina(r: Rutina) {
  const grupos = Array.from(new Set(r.ejercicios.map((e) => GRUPO_LABEL[e.grupo] ?? e.grupo)))
  return { cantidad: r.ejercicios.length, grupos }
}

// Una rutina guardada: resumen, ejercicios y el aviso de confirmación para borrarla.
export function RutinaTarjeta({
  rutina,
  confirmando,
  onEditar,
  onPedirBorrar,
  onCancelarBorrar,
  onBorrar,
}: {
  rutina: Rutina
  confirmando: boolean
  onEditar: (r: Rutina) => void
  onPedirBorrar: (id: string) => void
  onCancelarBorrar: () => void
  onBorrar: (id: string) => void
}) {
  const info = resumenRutina(rutina)
  return (
    <li className="rounded-[12px] border border-[var(--ax-line)] bg-[var(--ax-surface-raised)] p-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-base font-semibold text-[var(--ax-text)]">{rutina.nombre}</p>
          <p className="text-xs text-[var(--ax-muted)]">
            {info.cantidad} ejercicio{info.cantidad === 1 ? '' : 's'} · actualizada el {new Date(rutina.actualizada).toLocaleDateString('es-PA', { day: 'numeric', month: 'short' })}
          </p>
        </div>
        <Button variant="secondary" onClick={() => onEditar(rutina)}>
          <Pencil size={14} /> Editar
        </Button>
        <Button variant="secondary" onClick={() => onPedirBorrar(rutina.id)}>
          <Trash2 size={14} /> Eliminar
        </Button>
      </div>

      {info.grupos.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {info.grupos.map((g) => (
            <Badge key={g} tone="neutral">
              {g}
            </Badge>
          ))}
        </div>
      )}

      <ul className="mt-3 grid gap-2">
        {rutina.ejercicios.map((e) => {
          const imagen = e.foto_url ?? imagenEjercicio(e.imagenes?.[0])
          const detalle = [e.series && e.repeticiones ? `${e.series} × ${e.repeticiones}` : null, e.peso ? `${e.peso} ${e.unidad ?? 'kg'}` : null, e.descanso_seg ? `${e.descanso_seg} s` : null]
            .filter(Boolean)
            .join(' · ')
          return (
            <li key={`${rutina.id}-${e.posicion ?? e.nombre}`} className="flex items-center gap-3 rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface-sunken)] px-3 py-2">
              <span className="h-9 w-9 shrink-0 overflow-hidden rounded-[8px] border border-[var(--ax-line)] bg-[var(--ax-surface-raised)]">
                {imagen && <img src={imagen} alt="" loading="lazy" className="h-full w-full object-cover" />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-[var(--ax-text)]">{e.nombre}</span>
                <span className="block text-xs text-[var(--ax-muted)]">{detalle || 'Sin detalle'}</span>
              </span>
            </li>
          )
        })}
      </ul>

      {confirmando && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface-sunken)] p-3">
          <p className="text-sm text-[var(--ax-text-secondary)]">¿Eliminar «{rutina.nombre}»? No se puede deshacer.</p>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={onCancelarBorrar}>
              Cancelar
            </Button>
            <Button variant="danger" onClick={() => onBorrar(rutina.id)}>
              Eliminar
            </Button>
          </div>
        </div>
      )}
    </li>
  )
}
