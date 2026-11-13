'use client'

import { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { cx } from './utils'

export function Notice({ tone = 'neutral', icon: Icon, children, action }: { tone?: 'success' | 'warning' | 'neutral' | 'danger'; icon: LucideIcon; children: ReactNode; action?: ReactNode }) {
  const tones = {
    success: 'bg-[var(--ax-accent-soft)] text-[var(--ax-accent-text)]',
    warning: 'bg-[var(--ax-warning-soft)] text-[var(--ax-warning-text)]',
    danger: 'bg-[var(--ax-danger-soft)] text-[var(--ax-danger-text)]',
    neutral: 'border border-[var(--ax-line)] bg-[var(--ax-surface-raised)] text-[var(--ax-text-secondary)]',
  }
  return (
    <div role={tone === 'danger' ? 'alert' : 'status'} className={cx('flex items-start gap-2.5 rounded-[10px] p-3 text-[13px] font-medium leading-[18px]', tones[tone])}>
      <Icon size={16} aria-hidden="true" className="mt-px shrink-0" />
      <div className="min-w-0 flex-1">{children}</div>
      {action}
    </div>
  )
}

// Estado vacío con acción (tablero "Estados" en Figma).
