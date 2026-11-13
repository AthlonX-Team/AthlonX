'use client'

import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { Info } from 'lucide-react'

export function Hint({ icon: Icon = Info, children }: { icon?: LucideIcon; children: ReactNode }) {
  return (
    <div className="flex items-start gap-2 rounded-[10px] bg-[var(--ax-surface-raised)] px-3 py-2.5 text-[13px] leading-[18px] text-[var(--ax-text-secondary)]">
      <Icon size={14} aria-hidden="true" className="mt-0.5 shrink-0 text-[var(--ax-muted)]" />
      <div className="min-w-0">{children}</div>
    </div>
  )
}

// Confirmación en línea (reemplaza las ventanas de confirmación).
