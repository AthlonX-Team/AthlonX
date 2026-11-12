'use client'

import { porcentaje, tamano } from './utils';

export function Barra({ usado, limite, excede }: { usado: number; limite: number; excede: boolean }) {
  const pct = porcentaje(usado, limite)
  const tono = excede || pct >= 100 ? 'danger-text' : pct >= 80 ? 'warning-text' : 'accent'
  return (
    <div className="mt-3">
      <div className="h-2.5 overflow-hidden rounded-full bg-[var(--ax-surface-sunken)]">
        <div className="h-full rounded-full transition-[width] duration-500 ease-out motion-reduce:transition-none" style={{ width: `${Math.max(pct, 1)}%`, backgroundColor: `var(--ax-${tono})` }} />
      </div>
      <p className="mt-2 text-xs text-[var(--ax-muted)]">
        {tamano(usado)} de {tamano(limite)} · {pct < 0.1 && usado > 0 ? 'menos del 0,1' : pct.toFixed(1)}%
      </p>
    </div>
  )
}
