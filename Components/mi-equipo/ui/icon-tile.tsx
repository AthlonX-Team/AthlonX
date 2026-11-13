'use client'

import type { LucideIcon } from 'lucide-react'
import { cx } from './utils'

export function IconTile({ icon: Icon, size = 40, tone = 'accent' }: { icon: LucideIcon; size?: 36 | 40 | 56; tone?: 'accent' | 'muted' }) {
  const dimension = size === 56 ? 'h-14 w-14 rounded-[14px]' : size === 36 ? 'h-9 w-9 rounded-[10px]' : 'h-10 w-10 rounded-[10px]'
  return (
    <span
      aria-hidden="true"
      className={cx(
        'flex shrink-0 items-center justify-center',
        dimension,
        tone === 'accent' ? 'bg-[var(--ax-accent-soft)] text-[var(--ax-accent-text)]' : 'border border-[var(--ax-line)] bg-[var(--ax-surface-raised)] text-[var(--ax-text-secondary)]'
      )}
    >
      <Icon size={size === 56 ? 24 : 18} />
    </span>
  )
}

// Marca cuadrada para equipos, organizaciones y torneos (componente "Marca/Entidad").
