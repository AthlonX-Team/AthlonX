'use client'

import { Send } from 'lucide-react'

// Barra con la persona elegida y el botón para enviar la invitación.
export function SelectedCandidateBar({ name, loading }: { name: string; loading: boolean }) {
  return (
    <div className="mt-3 flex flex-col gap-3 rounded-lg border border-[#b4ff45]/30 bg-[#b4ff45]/5 p-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-[#dcffb6]">
        Persona seleccionada: <strong>{name}</strong>
      </p>
      <button
        type="submit"
        disabled={loading}
        className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#b4ff45] px-4 py-2 text-sm font-bold text-[#07131e] disabled:cursor-wait disabled:opacity-60"
      >
        <Send size={15} />
        {loading ? 'Enviando...' : 'Enviar invitación'}
      </button>
    </div>
  )
}
