'use client'

import { formatCountdown, useCountdown } from './utils'

export function CountdownCard({ deadline, label = 'Tiempo restante para editar' }: { deadline: string | null; label?: string }) {
  const { remaining, expired } = useCountdown(deadline)
  return (
    <div className={`rounded-[5px] border p-5 sm:p-6 ${expired ? 'border-red-400/40 bg-red-400/10' : 'border-[#b4ff45]/40 bg-[#b4ff45]/10'}`}>
      <p className="text-xs font-bold uppercase tracking-[.2em] text-[#b4ff45]">{label}</p>
      <p className={`mt-2 font-display text-4xl tracking-wider sm:text-5xl ${expired ? 'text-red-200' : 'text-white'}`}>{expired ? 'LISTA BLOQUEADA' : formatCountdown(remaining)}</p>
      <p className="mt-2 text-sm text-slate-300">
        {deadline
          ? `Cierre exacto: ${new Intl.DateTimeFormat('es-PA', { dateStyle: 'full', timeStyle: 'short' }).format(new Date(deadline))}`
          : 'La hora de cierre aparecerá cuando la fecha tenga calendario configurado.'}
      </p>
    </div>
  )
}
