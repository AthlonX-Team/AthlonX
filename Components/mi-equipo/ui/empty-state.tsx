'use client'

import { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'

export function EmptyState({ icon: Icon, title, description, action }: { icon: LucideIcon; title: string; description: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-[14px] border border-dashed border-[var(--ax-line-strong)] px-6 py-8 text-center">
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--ax-accent-soft)] text-[var(--ax-accent-text)]">
        <Icon size={20} aria-hidden="true" />
      </span>
      <p className="text-[15px] font-semibold text-[var(--ax-text)]">{title}</p>
      <p className="max-w-sm text-[13px] leading-5 text-[var(--ax-muted)]">{description}</p>
      {action}
    </div>
  )
}
