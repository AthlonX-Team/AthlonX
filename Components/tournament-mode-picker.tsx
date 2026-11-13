'use client'

import { Shuffle, Wand2 } from 'lucide-react'
import { cx } from './mi-equipo/ui'
import type { Mode } from './use-tournament-fixture-generator'

// Selector de modo (automático o manual) con las tarjetas de cada opción.
export function TournamentModePicker({ mode, setMode, knockout, copy }: { mode: Mode; setMode: (mode: Mode) => void; knockout: boolean; copy: Record<Mode, string> }) {
  return (
    <div role="radiogroup" aria-label="Modo de generación" className="grid gap-3 sm:grid-cols-2">
      {(['automatic', 'manual'] as const).map((value) => {
        const selected = mode === value
        const Icon = value === 'automatic' ? Wand2 : Shuffle
        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => setMode(value)}
            className={cx(
              'flex cursor-pointer items-start gap-3 rounded-[14px] border p-4 text-left transition-[background-color,border-color] duration-150',
              selected ? 'border-[var(--ax-accent-line)] bg-[var(--ax-accent-soft)]' : 'border-[var(--ax-line-strong)] hover:border-[var(--ax-accent-text)] hover:bg-[var(--ax-hover)]'
            )}
          >
            <span
              className={cx(
                'flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px]',
                selected ? 'bg-[var(--ax-accent)] text-[var(--ax-on-accent)]' : 'bg-[var(--ax-surface-raised)] text-[var(--ax-text-secondary)]'
              )}
            >
              <Icon size={17} aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className={cx('block text-sm font-semibold', selected ? 'text-[var(--ax-accent-text)]' : 'text-[var(--ax-text)]')}>
                {value === 'automatic' ? (knockout ? 'Sorteo automático' : 'Generación automática') : knockout ? 'Cruces manuales' : 'Generación manual'}
              </span>
              <span className="mt-1 block text-[13px] leading-5 text-[var(--ax-muted)]">{copy[value]}</span>
            </span>
          </button>
        )
      })}
    </div>
  )
}
