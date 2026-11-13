'use client'

export function Kpis({ items }: { items: Array<[string, string]> }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {items.map(([label, value]) => (
        <div key={label} className="rounded-[20px] border border-[var(--ax-line)] bg-[var(--ax-surface)] p-5">
          <p className="text-[11px] font-semibold uppercase tracking-[.1em] text-[var(--ax-muted)]">{label}</p>
          <p className="mt-1.5 font-display text-[36px] uppercase leading-none text-[var(--ax-text)]">{value}</p>
        </div>
      ))}
    </div>
  )
}
