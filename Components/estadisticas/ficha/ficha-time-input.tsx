'use client'

import { useState } from 'react'
import { FieldLabel, inputClass } from '../../mi-equipo/ui'

// Tiempo en segundos a partir de [minutos.]segundos.milésimas. Sin segundos válidos devuelve null.
export function parseTime(minutes: string, seconds: string, millis: string, conMinutos: boolean): number | null {
  if (!/^\d+$/.test(seconds) || !/^\d{0,3}$/.test(millis) || !/^\d*$/.test(minutes)) return null
  const minutesInSeconds = conMinutos && minutes ? Number(minutes) * 60 : 0
  return Number((minutesInSeconds + Number(seconds) + Number(`0.${(millis || '0').padEnd(3, '0')}`)).toFixed(3))
}

const digits = (text: string) => text.replace(/\D/g, '')

// Tiempo escrito con teclado: [minutos].segundos.milésimas, o solo segundos.milésimas si el test no pide minutos.
export function FichaTimeInput({ conMinutos, unit, onValue }: { conMinutos: boolean; unit: string; onValue: (value: number | null) => void }) {
  const [minutes, setMinutes] = useState('')
  const [seconds, setSeconds] = useState('')
  const [millis, setMillis] = useState('')

  function change(next: { minutes?: string; seconds?: string; millis?: string }) {
    const m = next.minutes ?? minutes
    const s = next.seconds ?? seconds
    const ms = next.millis ?? millis
    setMinutes(m)
    setSeconds(s)
    setMillis(ms)
    onValue(parseTime(m, s, ms, conMinutos))
  }

  return (
    <div className="flex items-end gap-2">
      {conMinutos && (
        <>
          <label className="block w-24">
            <FieldLabel>Minutos</FieldLabel>
            <input type="text" inputMode="numeric" autoComplete="off" className={inputClass} value={minutes} onChange={(event) => change({ minutes: digits(event.target.value) })} placeholder="0" />
          </label>
          <span aria-hidden="true" className="pb-2 font-display text-4xl leading-none text-[var(--ax-muted)]">
            .
          </span>
        </>
      )}
      <label className="block w-24">
        <FieldLabel>Segundos</FieldLabel>
        <input type="text" inputMode="numeric" autoComplete="off" className={inputClass} value={seconds} onChange={(event) => change({ seconds: digits(event.target.value) })} placeholder="0" />
      </label>
      <span aria-hidden="true" className="pb-2 font-display text-4xl leading-none text-[var(--ax-muted)]">
        .
      </span>
      <label className="block w-24">
        <FieldLabel>Milésimas</FieldLabel>
        <input
          type="text"
          inputMode="numeric"
          autoComplete="off"
          maxLength={3}
          className={inputClass}
          value={millis}
          onChange={(event) => change({ millis: digits(event.target.value).slice(0, 3) })}
          placeholder="000"
        />
      </label>
      <span className="pb-2.5 text-sm font-semibold text-[var(--ax-muted)]">{unit}</span>
    </div>
  )
}
