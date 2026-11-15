'use client'

import { formatCountdown, useCountdown } from './utils'

export function CountdownCard({ deadline, label = 'Tiempo restante para editar' }: { deadline: string | null; label?: string }) {
  const { remaining, expired } = useCountdown(deadline)
  return (
    <div className={`rounded-[5px] border p-5 sm:p-6 ${expired ? 'border-[var(--ax-danger-line)] bg-[var(--ax-danger-soft)]' : 'border-[var(--ax-accent-line)] bg-[var(--ax-accent-soft)]'}`}>
      <p className="text-xs font-bold uppercase tracking-[.2em] text-[var(--ax-accent-text)]">{label}</p>
      <p className={`mt-2 font-display text-4xl tracking-wider sm:text-5xl ${expired ? 'text-[var(--ax-danger-text)]' : 'text-[var(--ax-text)]'}`}>
        {expired ? 'LISTA BLOQUEADA' : formatCountdown(remaining)}
      </p>
      <p className="mt-2 text-sm text-[var(--ax-text-secondary)]">
        {deadline
          ? `Cierre exacto: ${new Intl.DateTimeFormat('es-PA', { dateStyle: 'full', timeStyle: 'short' }).format(new Date(deadline))}`
          : 'La hora de cierre aparecerá cuando la fecha tenga calendario configurado.'}
      </p>
    </div>
  )
}
