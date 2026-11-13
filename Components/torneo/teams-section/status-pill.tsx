'use client'

import { cx } from '../../mi-equipo/ui'

export function StatusPill({ tone, children }: { tone: 'accent' | 'warning' | 'muted'; children: React.ReactNode }) {
  const tones = {
    accent: 'border-[var(--ax-accent-line)] bg-[var(--ax-accent)]/10 text-[var(--ax-accent-text)]',
    warning: 'border-amber-300/40 bg-amber-300/10 text-amber-300',
    muted: 'border-[var(--ax-line-strong)] text-[var(--ax-muted)]',
  }
  return (
    <span className={cx('inline-flex shrink-0 items-center gap-1.5 rounded-[6px] border px-2.5 py-1 text-[11px] font-bold', tones[tone])}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {children}
    </span>
  )
}
