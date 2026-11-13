'use client'

export function Stat({ value, label }: { value: number; label: string }) {
  return (
    <div className="rounded-[24px] border border-[var(--ax-line)] bg-[var(--ax-surface)] p-7">
      <p className="font-display text-7xl font-bold leading-none text-[var(--ax-accent-text)]">{value}</p>
      <p className="mt-3 text-xs font-semibold uppercase tracking-[.16em] text-[var(--ax-muted)]">{label}</p>
    </div>
  )
}
