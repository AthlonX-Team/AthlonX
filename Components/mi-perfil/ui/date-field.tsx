'use client'

import { useEffect, useRef, useState } from 'react';
import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { cx, inputClass } from '../../mi-equipo/ui';
import { ReadValue } from './read-value';
import { isoPattern, labelClass, monthNames, pad2, partsOf, roundIconButton, todayIso, weekdayShort } from './utils';

export function DateField({ label, value, onChange, disabled = false, hint, min = '1900-01-01', max, name, startView = 'days', labelClassName, triggerClassName, placeholder = 'Selecciona una fecha', showToday = true }: { label: string; value: string; onChange: (value: string) => void; disabled?: boolean; hint?: string; min?: string; max?: string; name?: string; startView?: 'days' | 'years'; labelClassName?: string; triggerClassName?: string; placeholder?: string; showToday?: boolean }) {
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

  if (disabled) return <ReadValue label={label} value={selected ? `${selected.day} de ${monthNames[selected.month]} de ${selected.year}` : ''} hint={hint} />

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
  const cells: Array<number | null> = [...Array.from({ length: firstWeekday }, () => null), ...Array.from({ length: daysInMonth }, (_, index) => index + 1)]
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
        <button type="button" aria-haspopup="dialog" aria-expanded={open} aria-label={label} onClick={() => (open ? setOpen(false) : openPanel())} className={cx(triggerClassName ?? inputClass, 'flex cursor-pointer items-center justify-between gap-2 text-left', open && 'border-[var(--ax-accent-text)]')}>
          <span className={cx('truncate', !displayValue && 'text-[var(--ax-muted)]')}>{displayValue || placeholder}</span>
          <CalendarDays size={16} aria-hidden="true" className="shrink-0 text-[var(--ax-muted)]" />
        </button>

        {open && (
          <div role="dialog" aria-label={label} className="ax-drop-in absolute left-0 top-full z-40 mt-2 w-[300px] max-w-[calc(100vw-2rem)] rounded-xl border border-[var(--ax-line-strong)] bg-[var(--ax-surface-raised)] p-3.5 shadow-[var(--ax-shadow-pop)]">
            <div className="mb-3 flex items-center justify-between gap-2">
              <button type="button" onClick={() => shiftMonth(-1)} disabled={prevDisabled || view === 'years'} aria-label="Mes anterior" className={roundIconButton}><ChevronLeft size={18} aria-hidden="true" /></button>
              <button type="button" onClick={() => setView((current) => (current === 'days' ? 'years' : 'days'))} className="flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-semibold capitalize text-[var(--ax-text)] hover:bg-[var(--ax-hover)]">
                {view === 'days' ? `${monthNames[viewMonth]} ${viewYear}` : 'Seleccionar año'}
                <ChevronDown size={15} aria-hidden="true" className={cx('text-[var(--ax-accent-text)] transition-transform duration-150', view === 'years' && 'rotate-180')} />
              </button>
              <button type="button" onClick={() => shiftMonth(1)} disabled={nextDisabled || view === 'years'} aria-label="Mes siguiente" className={roundIconButton}><ChevronRight size={18} aria-hidden="true" /></button>
            </div>

            {view === 'days' ? (
              <>
                <div className="grid grid-cols-7 gap-1 pb-2">
                  {weekdayShort.map((day) => <span key={day} className="text-center text-[11px] font-semibold text-[var(--ax-muted)]">{day}</span>)}
                </div>
                <div className="grid grid-cols-7 gap-1">
                  {cells.map((day, index) => {
                    if (day === null) return <span key={`empty-${index}`} />
                    const iso = isoOf(day)
                    const isSelected = iso === value
                    const isToday = iso === today
                    const outOfRange = iso < min || iso > maxIso
                    return (
                      <button key={iso} type="button" disabled={outOfRange} onClick={() => pick(iso)} aria-pressed={isSelected} className={cx(
                        'mx-auto flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-sm disabled:cursor-not-allowed disabled:opacity-30',
                        isSelected ? 'bg-[var(--ax-accent)] font-bold text-[var(--ax-on-accent)]' : isToday ? 'border border-[var(--ax-accent-line)] text-[var(--ax-accent-text)] hover:bg-[var(--ax-accent-soft)]' : 'text-[var(--ax-text)] hover:bg-[var(--ax-hover)]',
                      )}>{day}</button>
                    )
                  })}
                </div>
              </>
            ) : (
              <div ref={yearListRef} className="grid max-h-64 grid-cols-4 gap-1.5 overflow-y-auto pr-1">
                {years.map((year) => {
                  const active = year === viewYear
                  return <button key={year} type="button" data-active={active} onClick={() => { setViewYear(year); setView('days') }} className={cx('cursor-pointer rounded-lg py-2 text-sm', active ? 'bg-[var(--ax-accent)] font-bold text-[var(--ax-on-accent)]' : 'text-[var(--ax-text)] hover:bg-[var(--ax-hover)]')}>{year}</button>
                })}
              </div>
            )}

            <div className="mt-3 flex items-center justify-between border-t border-[var(--ax-line)] pt-3">
              <button type="button" onClick={() => pick('')} className="cursor-pointer rounded-lg px-3 py-1.5 text-sm font-semibold text-[var(--ax-muted)] hover:text-[var(--ax-text)]">Borrar</button>
              {showToday && <button type="button" disabled={!todayAllowed} onClick={() => pick(today)} className="cursor-pointer rounded-lg px-3 py-1.5 text-sm font-semibold text-[var(--ax-accent-text)] hover:bg-[var(--ax-accent-soft)] disabled:cursor-not-allowed disabled:opacity-30">Hoy</button>}
            </div>
          </div>
        )}
      </div>
      {hint && <span className="block text-xs text-[var(--ax-muted)]">{hint}</span>}
    </div>
  )
}

// Bandera ISO 3166-1 alpha-2 desde country-flag-icons; si el código no existe en la librería no se muestra nada.
