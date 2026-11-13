'use client'

export function Datum({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[16px] bg-[var(--ax-surface-raised)] p-5">
      <p className="text-xs font-semibold uppercase tracking-[.16em] text-[var(--ax-muted)]">{label}</p>
      <p className="mt-2 text-lg font-semibold">{value}</p>
    </div>
  )
}
