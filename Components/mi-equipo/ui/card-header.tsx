'use client'

import { ReactNode } from 'react'
import { cx } from './utils'

export function CardHeader({ id, title, subtitle, actions, size = 'md' }: { id: string; title: string; subtitle?: ReactNode; actions?: ReactNode; size?: 'md' | 'lg' }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <h2 id={id} className={cx('font-display uppercase leading-none tracking-[.02em] text-[var(--ax-text)] [text-wrap:balance]', size === 'lg' ? 'text-[28px] sm:text-[32px]' : 'text-[26px]')}>
          {title}
        </h2>
        {subtitle && <p className="mt-1.5 text-[13px] text-[var(--ax-muted)]">{subtitle}</p>}
      </div>
      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </div>
  )
}

// Aviso inline (componente "aviso" de Figma): éxito, advertencia, neutro o error.
