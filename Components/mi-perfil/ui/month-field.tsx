'use client'

import { useRef, useState } from 'react'
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react'
import { cx, inputClass, useDismiss } from '../../mi-equipo/ui'
import { labelClass, monthNames, roundIconButton } from './utils'

const shortMonths = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sept', 'oct', 'nov', 'dic']

function currentMonth() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}

// Selector de mes (valor "AAAA-MM") con el mismo estilo que DateField; reemplaza el <input type="month"> nativo.
// hideLabel: el nombre queda solo para lectores de pantalla (filtros en línea).
export function MonthField({
  label,
  value,
  onChange,
  hideLabel = false,
  className,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  hideLabel?: boolean
  className?: string
}) {
  const [open, setOpen] = useState(false)
  const [viewYear, setViewYear] = useState(() => Number((value || currentMonth()).slice(0, 4)))
  const ref = useRef<HTMLDivElement>(null)
  useDismiss(ref, open, () => setOpen(false))

  const [year, month] = (value || '').split('-').map(Number)
  const display = year && month ? `${monthNames[month - 1]} de ${year}` : ''
  const today = currentMonth()

  function pick(next: string) {
    onChange(next)
    setOpen(false)
  }

  return (
    <div className={cx('min-w-0 space-y-1.5', className)}>
      <span className={hideLabel ? 'sr-only' : labelClass}>{label}</span>
      <div ref={ref} className="relative">
        <button
          type="button"
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-label={label}
          onClick={() => {
            if (!open && year) setViewYear(year)
            setOpen(!open)
          }}
          className={cx(inputClass, 'flex cursor-pointer items-center justify-between gap-2 text-left', open && 'border-[var(--ax-accent-text)]')}
        >
          <span className={cx('truncate first-letter:uppercase', !display && 'text-[var(--ax-muted)]')}>{display || 'Selecciona un mes'}</span>
          <CalendarDays size={16} aria-hidden="true" className="shrink-0 text-[var(--ax-muted)]" />
        </button>

        {open && (
          <div
            role="dialog"
            aria-label={label}
            className="ax-drop-in absolute left-0 top-full z-40 mt-2 w-[280px] max-w-[calc(100vw-2rem)] rounded-xl border border-[var(--ax-line-strong)] bg-[var(--ax-surface-raised)] p-3.5 shadow-[var(--ax-shadow-pop)]"
          >
            <div className="mb-3 flex items-center justify-between gap-2">
              <button type="button" onClick={() => setViewYear(viewYear - 1)} aria-label="Año anterior" className={roundIconButton}>
                <ChevronLeft size={18} aria-hidden="true" />
              </button>
              <span className="text-sm font-semibold tabular-nums text-[var(--ax-text)]">{viewYear}</span>
              <button type="button" onClick={() => setViewYear(viewYear + 1)} aria-label="Año siguiente" className={roundIconButton}>
                <ChevronRight size={18} aria-hidden="true" />
              </button>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {shortMonths.map((name, index) => {
                const iso = `${viewYear}-${String(index + 1).padStart(2, '0')}`
                const active = iso === value
                return (
                  <button
                    key={name}
                    type="button"
                    aria-pressed={active}
                    aria-label={`${monthNames[index]} de ${viewYear}`}
                    onClick={() => pick(iso)}
                    className={cx(
                      'cursor-pointer rounded-lg py-2 text-sm capitalize transition-colors duration-150',
                      active ? 'bg-[var(--ax-accent)] font-bold text-[var(--ax-on-accent)]' : 'text-[var(--ax-text)] hover:bg-[var(--ax-hover)]',
                      !active && iso === today && 'font-semibold text-[var(--ax-accent-text)] ring-1 ring-inset ring-[var(--ax-accent-text)]/50'
                    )}
                  >
                    {name}
                  </button>
                )
              })}
            </div>
            <div className="mt-3 flex justify-end border-t border-[var(--ax-line)] pt-3">
              <button
                type="button"
                onClick={() => pick(today)}
                className="cursor-pointer rounded-lg px-3 py-1.5 text-sm font-semibold text-[var(--ax-accent-text)] hover:bg-[var(--ax-accent-soft)]"
              >
                Este mes
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
