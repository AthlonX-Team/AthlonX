'use client'

import { Check } from 'lucide-react'

export function SaveStatus({ state }: { state: 'idle' | 'saving' | 'saved' | string }) {
  if (state === 'idle') return null
  if (state === 'saving')
    return (
      <span role="status" className="text-xs font-semibold text-[var(--ax-muted)]">
        Guardando…
      </span>
    )
  if (state === 'saved')
    return (
      <span role="status" className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--ax-accent-text)]">
        <Check size={14} aria-hidden="true" />
        Guardado
      </span>
    )
  return (
    <span role="alert" className="text-xs font-semibold text-[var(--ax-danger-text)]">
      {state}
    </span>
  )
}

// Estado de guardado inmediato: muestra "Guardado" unos segundos o el error.
