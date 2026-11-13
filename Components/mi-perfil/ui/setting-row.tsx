'use client'

import type { ReactNode } from 'react'

export function SettingRow({ title, description, right }: { title: string; description?: string; right: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3.5">
      <div className="min-w-0">
        <p className="text-sm font-semibold text-[var(--ax-text)]">{title}</p>
        {description && <p className="mt-0.5 text-[13px] leading-[18px] text-[var(--ax-muted)]">{description}</p>}
      </div>
      {right}
    </div>
  )
}
