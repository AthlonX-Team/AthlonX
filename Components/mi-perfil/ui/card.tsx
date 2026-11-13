'use client'

import type { ReactNode } from 'react'
import { cx } from '../../mi-equipo/ui'

export function Card({
  title,
  description,
  children,
  tone = 'default',
  action,
  className,
}: {
  title: string
  description?: string
  children: ReactNode
  tone?: 'default' | 'danger'
  action?: ReactNode
  className?: string
}) {
  const danger = tone === 'danger'
  return (
    <section
      className={cx(
        'flex min-w-0 flex-col gap-4 rounded-2xl border bg-[var(--ax-surface)] p-4 sm:gap-5 sm:rounded-[20px] sm:p-6',
        danger ? 'border-[var(--ax-danger-line)]' : 'border-[var(--ax-line)]',
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-1.5">
          <h2 className={cx('font-display text-[24px] uppercase leading-none tracking-[.02em] sm:text-[26px]', danger ? 'text-[var(--ax-danger-text)]' : 'text-[var(--ax-text)]')}>{title}</h2>
          {description && <p className="text-[13px] leading-[18px] text-[var(--ax-muted)]">{description}</p>}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
      {children}
    </section>
  )
}

// Dos tarjetas lado a lado en escritorio, apiladas en tablet y móvil.
