'use client'

import { cx } from '../../mi-equipo/ui'
import { ResultLetter } from '../../../lib/standings-print'

export function ResultPills({ recent, size = 'md' }: { recent: ResultLetter[]; size?: 'sm' | 'md' }) {
  if (!recent.length) return <span className="text-[13px] text-[var(--ax-muted)]">—</span>
  const tones = {
    G: 'bg-[var(--ax-accent-soft)] text-[var(--ax-accent-text)]',
    E: 'bg-[var(--ax-warning-soft)] text-[var(--ax-warning-text)]',
    P: 'bg-[var(--ax-danger-soft)] text-[var(--ax-danger-text)]',
  }
  const labels = { G: 'Ganó', E: 'Empató', P: 'Perdió' }
  return (
    <span className="inline-flex items-center gap-1" aria-label={`Últimos: ${recent.map((letter) => labels[letter]).join(', ')}`}>
      {recent.map((letter, index) => (
        <span
          key={index}
          aria-hidden="true"
          className={cx('flex items-center justify-center font-bold', size === 'sm' ? 'h-4 w-4 rounded text-[9px]' : 'h-[22px] w-[22px] rounded-md text-[10px]', tones[letter])}
        >
          {letter}
        </span>
      ))}
    </span>
  )
}
