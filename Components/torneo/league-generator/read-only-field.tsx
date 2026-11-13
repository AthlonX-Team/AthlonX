'use client'

import { FieldLabel } from '../../mi-equipo/ui'

export function ReadOnlyField({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <FieldLabel>{label}</FieldLabel>
      <p className="mt-1 flex h-10 items-center rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface-sunken)] px-3 text-sm font-semibold text-[var(--ax-text)]">{value}</p>
    </div>
  )
}
