'use client'

import { Coffee, X } from 'lucide-react'
import { Button, FieldLabel, inputClass } from '../../../mi-equipo/ui'
import type { LeagueVm } from './use-league-generator'

// Recesos entre bloques de partidos: se agregan, editan y quitan desde esta lista.
export function LeagueConfigRecesses({ vm, blockLabel }: { vm: LeagueVm; blockLabel: string }) {
  return (
    <div className="space-y-2">
      {vm.recesses.map((recess) => (
        <div key={recess.id} className="grid grid-cols-[minmax(0,1fr)_96px_36px] items-end gap-2">
          <label className="block">
            <FieldLabel>Receso después {blockLabel}</FieldLabel>
            <input
              type="number"
              min="1"
              inputMode="numeric"
              value={recess.afterBlock}
              onChange={(event) => vm.setRecesses((current) => current.map((item) => (item.id === recess.id ? { ...item, afterBlock: event.target.value } : item)))}
              className={inputClass}
            />
          </label>
          <label className="block">
            <FieldLabel>Minutos</FieldLabel>
            <input
              type="number"
              min="1"
              inputMode="numeric"
              value={recess.minutes}
              onChange={(event) => vm.setRecesses((current) => current.map((item) => (item.id === recess.id ? { ...item, minutes: event.target.value } : item)))}
              className={inputClass}
            />
          </label>
          <button
            type="button"
            onClick={() => vm.setRecesses((current) => current.filter((item) => item.id !== recess.id))}
            aria-label="Quitar receso"
            className="flex h-10 w-9 cursor-pointer items-center justify-center rounded-[10px] text-[var(--ax-muted)] hover:bg-[var(--ax-danger-soft)] hover:text-[var(--ax-danger-text)]"
          >
            <X size={15} />
          </button>
        </div>
      ))}
      <Button size="sm" variant="ghost" icon={Coffee} onClick={() => vm.setRecesses((current) => [...current, { id: Date.now(), afterBlock: '3', minutes: '60' }])}>
        Agregar receso
      </Button>
      {vm.recesses.length > 0 && (
        <p className="text-xs leading-[18px] text-[var(--ax-muted)]">Después de un receso el siguiente partido empieza al terminar el receso, sin sumar el intervalo.</p>
      )}
    </div>
  )
}
