'use client'

import { Dumbbell } from 'lucide-react'
import { GRUPO_LABEL, imagenEjercicio, Ejercicio } from '../../../lib/exercises'
import { Badge, Button } from '../../mi-equipo/ui'

export function TarjetaEjercicio({ ejercicio, propio, accion, onEditar }: { ejercicio: Ejercicio; propio: boolean; accion?: () => void; onEditar?: () => void }) {
  // Un ejercicio propio puede traer su foto personalizada; los del catálogo, la suya del catálogo.
  const imagen = ejercicio.foto_url ?? imagenEjercicio(ejercicio.imagenes?.[0])
  return (
    <div className="grid gap-2.5 rounded-[12px] border border-[var(--ax-line)] bg-[var(--ax-surface-raised)] p-3">
      <div className="relative aspect-[4/3] overflow-hidden rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface-sunken)]">
        {imagen ? (
          <img src={imagen} alt={ejercicio.nombre} loading="lazy" className="h-full w-full object-cover" />
        ) : (
          <span className="flex h-full w-full items-center justify-center text-[var(--ax-muted)]">
            <Dumbbell size={22} aria-hidden="true" />
          </span>
        )}
      </div>
      <div className="grid gap-1">
        <p className="text-sm font-semibold text-[var(--ax-text)]">{ejercicio.nombre}</p>
        <p className="text-xs text-[var(--ax-muted)]">
          {GRUPO_LABEL[ejercicio.grupo] ?? ejercicio.grupo}
          {ejercicio.equipo ? ` · ${ejercicio.equipo}` : ''}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone={propio ? 'warning' : 'neutral'}>{propio ? 'Mío' : 'AthlonX'}</Badge>
        <span className="flex-1" />
        {onEditar && (
          <Button variant="ghost" size="sm" onClick={onEditar}>
            Editar
          </Button>
        )}
        {accion && (
          <Button variant="secondary" size="sm" onClick={accion}>
            Agregar
          </Button>
        )}
      </div>
    </div>
  )
}

// Buscador con filtros por grupo. Sirve tanto para explorar como para elegir al armar una rutina.
