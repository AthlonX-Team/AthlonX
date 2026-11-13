'use client'

import { RefObject } from 'react'
import { cx } from '../../mi-equipo/ui'
import { weekdayShort } from './utils'

// Cuadrícula de días del mes: días fuera de rango deshabilitados, la fecha elegida y hoy resaltados.
export function DateDaysGrid({
  cells,
  isoOf,
  value,
  today,
  min,
  maxIso,
  onPick,
}: {
  cells: Array<number | null>
  isoOf: (day: number) => string
  value: string
  today: string
  min: string
  maxIso: string
  onPick: (iso: string) => void
}) {
  return (
    <>
      <div className="grid grid-cols-7 gap-1 pb-2">
        {weekdayShort.map((day) => (
          <span key={day} className="text-center text-[11px] font-semibold text-[var(--ax-muted)]">
            {day}
          </span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {cells.map((day, index) => {
          if (day === null) return <span key={`empty-${index}`} />
          const iso = isoOf(day)
          const isSelected = iso === value
          const isToday = iso === today
          const outOfRange = iso < min || iso > maxIso
          return (
            <button
              key={iso}
              type="button"
              disabled={outOfRange}
              onClick={() => onPick(iso)}
              aria-pressed={isSelected}
              className={cx(
                'mx-auto flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-sm disabled:cursor-not-allowed disabled:opacity-30',
                isSelected
                  ? 'bg-[var(--ax-accent)] font-bold text-[var(--ax-on-accent)]'
                  : isToday
                    ? 'border border-[var(--ax-accent-line)] text-[var(--ax-accent-text)] hover:bg-[var(--ax-accent-soft)]'
                    : 'text-[var(--ax-text)] hover:bg-[var(--ax-hover)]'
              )}
            >
              {day}
            </button>
          )
        })}
      </div>
    </>
  )
}

// Lista de años para elegir rápido; el año activo queda marcado y centrado al abrir.
export function DateYearsGrid({
  years,
  viewYear,
  listRef,
  onPick,
}: {
  years: number[]
  viewYear: number
  listRef: RefObject<HTMLDivElement | null>
  onPick: (year: number) => void
}) {
  return (
    <div ref={listRef} className="grid max-h-64 grid-cols-4 gap-1.5 overflow-y-auto pr-1">
      {years.map((year) => {
        const active = year === viewYear
        return (
          <button
            key={year}
            type="button"
            data-active={active}
            onClick={() => onPick(year)}
            className={cx('cursor-pointer rounded-lg py-2 text-sm', active ? 'bg-[var(--ax-accent)] font-bold text-[var(--ax-on-accent)]' : 'text-[var(--ax-text)] hover:bg-[var(--ax-hover)]')}
          >
            {year}
          </button>
        )
      })}
    </div>
  )
}
