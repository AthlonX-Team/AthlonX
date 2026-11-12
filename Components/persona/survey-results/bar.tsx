'use client'

export function Bar({ label, count, total }: { label: string; count: number; total: number }) {
  const percent = total > 0 ? (count / total) * 100 : 0
  return (
    <div className="grid grid-cols-[minmax(64px,auto)_1fr_auto] items-center gap-3">
      <span className="truncate text-sm text-[var(--ax-text-secondary)]">{label}</span>
      <span className="h-2.5 overflow-hidden rounded-full bg-[var(--ax-surface-sunken)]">
        <span className="block h-full rounded-full bg-[var(--ax-accent)] transition-[width] duration-300 ease-out motion-reduce:transition-none" style={{ width: `${percent}%` }} />
      </span>
      <span className="text-sm tabular-nums text-[var(--ax-muted)]">{count > 0 ? `${count} · ${Math.round(percent)}%` : '0'}</span>
    </div>
  )
}

// Cómo se lee una respuesta suelta, según el tipo de pregunta.
