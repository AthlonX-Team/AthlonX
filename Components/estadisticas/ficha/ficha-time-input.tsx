'use client'

import { FieldLabel, inputClass } from '../../mi-equipo/ui'

// Tiempo escrito con teclado como [segundos].[milésimas]. Devuelve null mientras no hay segundos válidos.
export function parseTime(seconds: string, millis: string): number | null {
  if (!/^\d+$/.test(seconds)) return null
  if (!/^\d{0,3}$/.test(millis)) return null
  return Number((Number(seconds) + Number(`0.${(millis || '0').padEnd(3, '0')}`)).toFixed(3))
}

export function FichaTimeInput({ seconds, millis, onChange, unit }: { seconds: string; millis: string; onChange: (seconds: string, millis: string) => void; unit: string }) {
  return (
    <div className="flex items-end gap-2">
      <label className="block w-28">
        <FieldLabel>Segundos</FieldLabel>
        <input
          type="text"
          inputMode="numeric"
          autoComplete="off"
          className={inputClass}
          value={seconds}
          onChange={(event) => onChange(event.target.value.replace(/\D/g, ''), millis)}
          placeholder="0"
        />
      </label>
      <span aria-hidden="true" className="pb-2 font-display text-4xl leading-none text-[var(--ax-muted)]">
        .
      </span>
      <label className="block w-28">
        <FieldLabel>Milésimas</FieldLabel>
        <input
          type="text"
          inputMode="numeric"
          autoComplete="off"
          maxLength={3}
          className={inputClass}
          value={millis}
          onChange={(event) => onChange(seconds, event.target.value.replace(/\D/g, '').slice(0, 3))}
          placeholder="000"
        />
      </label>
      <span className="pb-2.5 text-sm font-semibold text-[var(--ax-muted)]">{unit}</span>
    </div>
  )
}
