'use client'

import { ReactNode } from 'react'

export function FieldWithIcon({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <div className={'flex min-h-11 items-center gap-3 rounded-[10px] border border-[var(--ax-line-strong)] bg-[var(--ax-surface-sunken)] px-3 transition-colors ' +
      'duration-150 focus-within:border-[var(--ax-accent-text)]'}>
      <span className="shrink-0 text-[var(--ax-accent-text)]">{icon}</span>
      {children}
    </div>
  )
}
