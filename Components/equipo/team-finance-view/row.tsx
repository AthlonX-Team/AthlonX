'use client'

export function Row({ title, sub, chip, right }: { title: string; sub?: string; chip?: React.ReactNode; right?: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2 border-t border-[var(--ax-line)] pt-3 first:border-0 first:pt-0 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-[var(--ax-text)]">{title}</p>
        {sub && <p className="text-xs text-[var(--ax-muted)]">{sub}</p>}
      </div>
      <div className="flex flex-wrap items-center gap-2.5">
        {chip}
        {right}
      </div>
    </div>
  )
}

// Finanzas del equipo (diseño de Figma: Equipo · Free/Pro/Élite · Finanzas). Propietario, directivos y tesoreros.
