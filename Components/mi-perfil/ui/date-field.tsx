'use client'

import { useEffect, useRef, useState } from 'react'
import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react'
import { cx, inputClass } from '../../mi-equipo/ui'
import { ReadValue } from './read-value'
import { DateDaysGrid, DateYearsGrid } from './date-field-grids'
import { DateFooter, DateMonthHeader } from './date-field-parts'
import { isoPattern, labelClass, monthNames, pad2, partsOf, roundIconButton, todayIso } from './utils'

export function DateField({
  label,
  value,
  onChange,
  disabled = false,
  hint,
  min = '1900-01-01',
  max,
  name,
  startView = 'days',
  labelClassName,
  triggerClassName,
  placeholder = 'Selecciona una fecha',
  showToday = true,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  disabled?: boolean
  hint?: string
  min?: string
  max?: string
  name?: string
  startView?: 'days' | 'years'
  labelClassName?: string
  triggerClassName?: string
  placeholder?: string
  showToday?: boolean
}) {
  const today = todayIso()
  const maxIso = max ?? today
  const [open, setOpen] = useState(false)
  const [view, setView] = useState<'days' | 'years'>('days')
  const [viewYear, setViewYear] = useState(() => partsOf(maxIso).year)
  const [viewMonth, setViewMonth] = useState(() => partsOf(maxIso).month)
  const wrapperRef = useRef<HTMLDivElement>(null)
  const yearListRef = useRef<HTMLDivElement>(null)

  const valid = isoPattern.test(value)
  const selected = valid ? partsOf(value) : null
  const displayValue = selected ? `${pad2(selected.day)}/${pad2(selected.month + 1)}/${selected.year}` : ''
  const minParts = partsOf(min)
  const maxParts = partsOf(maxIso)
  const monthIndex = viewYear * 12 + viewMonth
  const prevDisabled = monthIndex <= minParts.year * 12 + minParts.month
  const nextDisabled = monthIndex >= maxParts.year * 12 + maxParts.month

  useEffect(() => {
    if (!open) return
    function onPointerDown(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) setOpen(false)
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  useEffect(() => {
    if (open && view === 'years') yearListRef.current?.querySelector('[data-active="true"]')?.scrollIntoView({ block: 'center' })
  }, [open, view])

  if (disabled)
    return <ReadValue label={label} value={selected ? `${selected.day} de ${monthNames[selected.month]} de ${selected.year}` : ''} hint={hint} />

  function openPanel() {
    // Sin fecha elegida abre en el mes actual (o en el límite más cercano).
    const base = selected ?? partsOf(today < min ? min : today > maxIso ? maxIso : today)
    setViewYear(selected ? base.year : startView === 'years' ? Math.min(base.year, maxParts.year) : base.year)
    setViewMonth(base.month)
    setView(selected ? 'days' : startView)
    setOpen(true)
  }

  function shiftMonth(delta: number) {
    const next = monthIndex + delta
    setViewYear(Math.floor(next / 12))
    setViewMonth(next % 12)
  }

  const firstWeekday = new Date(viewYear, viewMonth, 1).getDay()
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate()
  const cells: Array<number | null> = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ]
  while (cells.length % 7 !== 0) cells.push(null)
  const years = Array.from({ length: maxParts.year - minParts.year + 1 }, (_, index) => maxParts.year - index)

  function isoOf(day: number) {
    return `${viewYear}-${pad2(viewMonth + 1)}-${pad2(day)}`
  }

  function pick(iso: string) {
    onChange(iso)
    setOpen(false)
  }

  const todayAllowed = today >= min && today <= maxIso
  return (
    <div className="min-w-0 space-y-1.5">
      <span className={labelClassName ?? labelClass}>{label}</span>
      <div ref={wrapperRef} className="relative">
        {name && <input type="hidden" name={name} value={valid ? value : ''} />}
        <button
          type="button"
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-label={label}
          onClick={() => (open ? setOpen(false) : openPanel())}
          className={cx(triggerClassName ?? inputClass, 'flex cursor-pointer items-center justify-between gap-2 text-left', open && 'border-[var(--ax-accent-text)]')}
        >
          <span className={cx('truncate', !displayValue && 'text-[var(--ax-muted)]')}>{displayValue || placeholder}</span>
          <CalendarDays size={16} aria-hidden="true" className="shrink-0 text-[var(--ax-muted)]" />
        </button>

        {open && (
          <div
            role="dialog"
            aria-label={label}
            className={[
              'ax-drop-in absolute left-0 top-full z-40 mt-2 w-[300px] max-w-[calc(100vw-2rem)] rounded-xl border',
              'border-[var(--ax-line-strong)] bg-[var(--ax-surface-raised)] p-3.5 shadow-[var(--ax-shadow-pop)]',
            ].join(' ')}
          >
            <DateMonthHeader
              view={view}
              viewMonth={viewMonth}
              viewYear={viewYear}
              label={label}
              prevDisabled={prevDisabled}
              nextDisabled={nextDisabled}
              onPrev={() => shiftMonth(-1)}
              onNext={() => shiftMonth(1)}
              onToggleView={() => setView((current) => (current === 'days' ? 'years' : 'days'))}
            />
            {view === 'days' ? (
              <DateDaysGrid cells={cells} isoOf={isoOf} value={value} today={today} min={min} maxIso={maxIso} onPick={pick} />
            ) : (
              <DateYearsGrid
                years={years}
                viewYear={viewYear}
                listRef={yearListRef}
                onPick={(year) => {
                  setViewYear(year)
                  setView('days')
                }}
              />
            )}

            <DateFooter onClear={() => pick('')} showToday={showToday} todayAllowed={todayAllowed} onToday={() => pick(today)} />
          </div>
        )}
      </div>
      {hint && <span className="block text-xs text-[var(--ax-muted)]">{hint}</span>}
    </div>
  )
}

// Bandera ISO 3166-1 alpha-2 desde country-flag-icons; si el código no existe en la librería no se muestra nada.
