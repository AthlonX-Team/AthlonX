'use client'

export function StatTile({ label, value, detail }: { label: string; value: string; detail?: string }) {
  return (
    <div className="min-w-0 rounded-[14px] border border-[var(--ax-line)] bg-[var(--ax-surface)] p-4">
      <p className="text-xs font-medium text-[var(--ax-muted)]">{label}</p>
      <p className="mt-1 font-display text-[30px] uppercase leading-8 tracking-[.02em] text-[var(--ax-text)]">{value}</p>
      {detail && <p className="mt-1 truncate text-xs text-[var(--ax-muted)]">{detail}</p>}
    </div>
  )
}
