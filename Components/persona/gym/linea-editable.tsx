'use client'

import { GripVertical, X } from 'lucide-react'
import { GRUPO_LABEL, imagenEjercicio, type LineaRutina } from '../../../lib/exercises'
import { FieldLabel, Segment, inputClass } from '../../mi-equipo/ui'

export type BorradorLinea = LineaRutina & { clave: string }

const UNIDADES: Array<'kg' | 'lb'> = ['kg', 'lb']

// Una línea de la rutina en edición: orden, imagen, series, repeticiones, peso y descanso.
export function LineaEditable({
  linea,
  posicion,
  unidadPorDefecto,
  onCambiar,
  onMover,
  onQuitar,
}: {
  linea: BorradorLinea
  posicion: number
  unidadPorDefecto: 'kg' | 'lb'
  onCambiar: (clave: string, patch: Partial<BorradorLinea>) => void
  onMover: (clave: string, paso: number) => void
  onQuitar: (clave: string) => void
}) {
  const imagen = linea.foto_url ?? imagenEjercicio(linea.imagenes?.[0])
  return (
    <li className="grid gap-3 rounded-[12px] border border-[var(--ax-line)] bg-[var(--ax-surface-raised)] p-3 lg:flex lg:items-center">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <div className="flex flex-col">
          <button type="button" aria-label="Subir" onClick={() => onMover(linea.clave, -1)} className="cursor-pointer text-[var(--ax-muted)] hover:text-[var(--ax-text)]">
            ▲
          </button>
          <button type="button" aria-label="Bajar" onClick={() => onMover(linea.clave, 1)} className="cursor-pointer text-[var(--ax-muted)] hover:text-[var(--ax-text)]">
            ▼
          </button>
        </div>
        <span className="h-11 w-11 shrink-0 overflow-hidden rounded-[8px] border border-[var(--ax-line)] bg-[var(--ax-surface-sunken)]">
          {imagen ? (
            <img src={imagen} alt="" className="h-full w-full object-cover" loading="lazy" />
          ) : (
            <span className="flex h-full w-full items-center justify-center text-[var(--ax-muted)]">
              <GripVertical size={14} aria-hidden="true" />
            </span>
          )}
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-[var(--ax-text)]">
            {posicion}. {linea.nombre}
          </p>
          <p className="text-xs text-[var(--ax-muted)]">
            {GRUPO_LABEL[linea.grupo] ?? linea.grupo}
            {linea.equipo ? ` · ${linea.equipo}` : ''}
          </p>
        </div>
      </div>
      <div className="flex flex-wrap items-end gap-2">
        <label className="block w-[72px]">
          <FieldLabel>Series</FieldLabel>
          <input
            className={inputClass}
            type="number"
            min={1}
            max={20}
            value={linea.series ?? ''}
            onChange={(e) => onCambiar(linea.clave, { series: e.target.value === '' ? null : Number(e.target.value) })}
          />
        </label>
        <label className="block w-[84px]">
          <FieldLabel>Reps</FieldLabel>
          <input className={inputClass} value={linea.repeticiones ?? ''} placeholder="10" onChange={(e) => onCambiar(linea.clave, { repeticiones: e.target.value })} />
        </label>
        <label className="block w-[90px]">
          <FieldLabel>Peso</FieldLabel>
          <input className={inputClass} type="number" min={0} value={linea.peso ?? ''} onChange={(e) => onCambiar(linea.clave, { peso: e.target.value === '' ? null : Number(e.target.value) })} />
        </label>
        <div className="flex gap-1 pb-0.5">
          {UNIDADES.map((u) => (
            <Segment key={u} active={(linea.unidad ?? unidadPorDefecto) === u} label={u} onClick={() => onCambiar(linea.clave, { unidad: u })} />
          ))}
        </div>
        <label className="block w-[96px]">
          <FieldLabel>Descanso (s)</FieldLabel>
          <input
            className={inputClass}
            type="number"
            min={0}
            max={900}
            value={linea.descanso_seg ?? ''}
            onChange={(e) => onCambiar(linea.clave, { descanso_seg: e.target.value === '' ? null : Number(e.target.value) })}
          />
        </label>
        <button
          type="button"
          aria-label={`Quitar ${linea.nombre}`}
          onClick={() => onQuitar(linea.clave)}
          className="mb-0.5 shrink-0 cursor-pointer rounded-[8px] border border-[var(--ax-line)] p-2.5 text-[var(--ax-muted)] hover:border-[var(--ax-danger-line)] hover:text-[var(--ax-danger-text)]"
        >
          <X size={14} aria-hidden="true" />
        </button>
      </div>
    </li>
  )
}
