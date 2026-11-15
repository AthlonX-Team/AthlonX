'use client'

import { Save, Send } from 'lucide-react'

// Guardar la lista (borrador) y enviarla cuando ya tiene al menos 5 jugadores.
export function CallupSaveBar({
  canEditSelection,
  isSubmitted,
  saving,
  allowSubmit,
  selectedCount,
  onSaveDraft,
  onSubmit,
}: {
  canEditSelection: boolean
  isSubmitted: boolean
  saving: boolean
  allowSubmit: boolean
  selectedCount: number
  onSaveDraft: () => void
  onSubmit: () => void
}) {
  return (
    <>
      {canEditSelection && (
    <div className="flex flex-wrap gap-3">
      <button
        type="button"
        onClick={onSaveDraft}
        disabled={saving}
        className="inline-flex cursor-pointer items-center gap-2 rounded-[5px] border border-[var(--ax-line-strong)] px-4 py-3 text-sm font-bold text-[var(--ax-text)] disabled:opacity-50"
      >
        <Save size={16} />
        {isSubmitted ? 'Guardar cambios' : 'Guardar lista'}
      </button>
      {allowSubmit && (
        <button
          type="button"
          onClick={onSubmit}
          disabled={saving || selectedCount < 5}
          className="inline-flex cursor-pointer items-center gap-2 rounded-[5px] bg-[var(--ax-accent)] px-4 py-3 font-bold text-[var(--ax-on-accent)] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Send size={16} />
          Enviar lista
        </button>
      )}
      {allowSubmit && selectedCount < 5 && <p className="w-full text-sm text-[var(--ax-warning-text)]">Selecciona al menos 5 jugadores para enviar la lista.</p>}
    </div>
      )}
    </>
  )
}
