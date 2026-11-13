'use client'

import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'

export function FixedChip({ icon: Icon, children }: { icon: LucideIcon; children: ReactNode }) {
  return (
    <span className="inline-flex h-6 shrink-0 items-center gap-1.5 rounded-full border border-[var(--ax-line-strong)] px-2.5 text-xs font-semibold whitespace-nowrap text-[var(--ax-text-secondary)]">
      <Icon size={12} aria-hidden="true" className="text-[var(--ax-muted)]" />
      {children}
    </span>
  )
}

// Lista de filas separadas por líneas (ajustes, equipos, directivos).
