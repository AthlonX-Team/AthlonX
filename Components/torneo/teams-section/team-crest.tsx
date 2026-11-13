'use client'

import { cx } from '../../mi-equipo/ui'

export function TeamCrest({ name, logoUrl = null, size = 40 }: { name: string; logoUrl?: string | null; size?: 32 | 40 }) {
  return (
    <span
      className={cx(
        'flex shrink-0 items-center justify-center overflow-hidden rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface-raised)] font-bold text-[var(--ax-text)]',
        size === 40 ? 'h-10 w-10 text-sm' : 'h-8 w-8 text-xs'
      )}
    >
      {logoUrl ? <img src={logoUrl} alt="" className="h-full w-full object-cover" /> : name.slice(0, 1).toUpperCase()}
    </span>
  )
}
