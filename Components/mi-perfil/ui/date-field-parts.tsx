'use client'

import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react'
import { cx } from '../../mi-equipo/ui'
import { monthNames, roundIconButton } from './utils'

// Encabezado del calendario: mes anterior y siguiente, y el selector de mes/año.
export function DateMonthHeader({
  view,
  viewMonth,
  viewYear,
  label,
  prevDisabled,
  nextDisabled,
  onPrev,
  onNext,
  onToggleView,
}: {
  view: 'days' | 'years'
  viewMonth: number
  viewYear: number
  label: string
  prevDisabled: boolean
  nextDisabled: boolean
  onPrev: () => void
  onNext: () => void
  onToggleView: () => void
}) {
  return (
    <div className="mb-3 flex items-center justify-between gap-2">
      <button
        type="button"
        onClick={() => onPrev}
        disabled={prevDisabled || view === 'years'}
        aria-label="Mes anterior"
        className={roundIconButton}
      >
        <ChevronLeft size={18} aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={() => onToggleView}
        className="flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-semibold capitalize text-[var(--ax-text)] hover:bg-[var(--ax-hover)]"
      >
        {view === 'days' ? `${monthNames[viewMonth]} ${viewYear}` : 'Seleccionar año'}
        <ChevronDown
          size={15}
          aria-hidden="true"
          className={cx('text-[var(--ax-accent-text)] transition-transform duration-150', view === 'years' && 'rotate-180')}
        />
      </button>
      <button
        type="button"
        onClick={() => onNext}
        disabled={nextDisabled || view === 'years'}
        aria-label="Mes siguiente"
        className={roundIconButton}
      >
        <ChevronRight size={18} aria-hidden="true" />
      </button>
    </div>

  )
}

// Pie del calendario: borrar la fecha o elegir hoy.
export function DateFooter({ onClear, showToday, todayAllowed, onToday }: { onClear: () => void; showToday: boolean; todayAllowed: boolean; onToday: () => void }) {
  return (
    <div className="mt-3 flex items-center justify-between border-t border-[var(--ax-line)] pt-3">
      <button type="button" onClick={onClear} className="cursor-pointer rounded-lg px-3 py-1.5 text-sm font-semibold text-[var(--ax-muted)] hover:text-[var(--ax-text)]">
        Borrar
      </button>
      {showToday && (
        <button
          type="button"
          disabled={!todayAllowed}
          onClick={onToday}
          className="cursor-pointer rounded-lg px-3 py-1.5 text-sm font-semibold text-[var(--ax-accent-text)] hover:bg-[var(--ax-accent-soft)] disabled:cursor-not-allowed disabled:opacity-30"
        >
          Hoy
        </button>
      )}
    </div>
  )
}
