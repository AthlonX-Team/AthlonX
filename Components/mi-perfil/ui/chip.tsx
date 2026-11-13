'use client'

import type { ReactNode } from 'react'
import { Badge } from '../../mi-equipo/ui'

export function Chip({ children, tone = 'default' }: { children: ReactNode; tone?: 'default' | 'lime' }) {
  return tone === 'lime' ? (
    <span className="inline-flex h-6 shrink-0 items-center rounded-full bg-[var(--ax-accent-soft)] px-2.5 text-xs font-semibold whitespace-nowrap text-[var(--ax-accent-text)]">{children}</span>
  ) : (
    <Badge>{children}</Badge>
  )
}

// Insignia de visibilidad fija ("Siempre público", "Solo tú").
