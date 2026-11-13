'use client'

export function BarRow({ label, value, pct }: { label: string; value: string; pct: number }) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex justify-between gap-4 text-sm">
        <span>{label}</span>
        <span className="font-semibold tabular-nums">{value}</span>
      </div>
      <div className="h-2 rounded-full bg-[var(--ax-line)]">
        <div className="h-2 rounded-full bg-[var(--ax-accent)]" style={{ width: `${Math.min(100, pct)}%` }} />
      </div>
    </div>
  )
}
