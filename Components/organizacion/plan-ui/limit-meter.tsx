'use client'

export function LimitMeter({ label, used, limit }: { label: string; used: number; limit: number | null | undefined }) {
  const unlimited = limit === null || limit === undefined
  const text = unlimited ? `${used} · Sin límite` : limit === 0 ? 'No incluido en tu plan' : `${used} de ${limit}`
  const pct = unlimited ? 25 : limit === 0 ? 0 : Math.min(100, Math.round((used / limit) * 100))
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-4 text-sm">
        <span className="text-[var(--ax-text)]">{label}</span>
        <span className="font-semibold tabular-nums text-[var(--ax-text)]">{text}</span>
      </div>
      <div className="h-2 w-full rounded-full bg-[var(--ax-line)]">
        <div className="h-2 rounded-full bg-[var(--ax-accent)]" style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

// Fila bloqueada (componente "Bloqueado" de Figma): función, chip "Disponible en …" y "Mejorar plan".
