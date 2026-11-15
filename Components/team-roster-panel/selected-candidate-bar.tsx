'use client'

import { Send } from 'lucide-react'

// Barra con la persona elegida y el botón para enviar la invitación.
export function SelectedCandidateBar({ name, loading }: { name: string; loading: boolean }) {
  return (
    <div className="mt-3 flex flex-col gap-3 rounded-lg border border-[var(--ax-accent-line)] bg-[var(--ax-accent-soft)] p-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-[var(--ax-accent-text)]">
        Persona seleccionada: <strong>{name}</strong>
      </p>
      <button
        type="submit"
        disabled={loading}
        className={[
          'inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-[var(--ax-accent)] px-4 py-2',
          'text-sm font-bold text-[var(--ax-on-accent)] disabled:cursor-wait disabled:opacity-60',
        ].join(' ')}
      >
        <Send size={15} />
        {loading ? 'Enviando...' : 'Enviar invitación'}
      </button>
    </div>
  )
}
