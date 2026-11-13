'use client'

import { ReactNode } from 'react'
import { cx, focusRing } from './utils'

export function Segment({ active, label, count, onClick, disabled }: { active: boolean; label: string; count?: ReactNode; onClick?: () => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={active}
      className={cx(
        'inline-flex h-9 shrink-0 cursor-pointer items-center gap-2 rounded-full px-3.5 text-[13px] font-semibold whitespace-nowrap ' +
        'transition-[background-color,border-color,color] duration-150 disabled:cursor-not-allowed disabled:opacity-60',
        focusRing,
        active
          ? 'bg-[var(--ax-accent)] text-[var(--ax-on-accent)]'
          : 'border border-[var(--ax-line-strong)] text-[var(--ax-text-secondary)] hover:border-[var(--ax-accent-text)] hover:text-[var(--ax-text)]'
      )}
    >
      {label}
      {count !== undefined && <span className={cx('font-medium tabular-nums', active ? 'text-[var(--ax-on-accent)]' : 'text-[var(--ax-muted)]')}>{count}</span>}
    </button>
  )
}
