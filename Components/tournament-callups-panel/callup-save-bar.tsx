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
        className="inline-flex cursor-pointer items-center gap-2 rounded-[5px] border border-[#31556b] px-4 py-3 text-sm font-bold text-slate-200 disabled:opacity-50"
      >
        <Save size={16} />
        {isSubmitted ? 'Guardar cambios' : 'Guardar lista'}
      </button>
      {allowSubmit && (
        <button
          type="button"
          onClick={onSubmit}
          disabled={saving || selectedCount < 5}
          className="inline-flex cursor-pointer items-center gap-2 rounded-[5px] bg-[#b4ff45] px-4 py-3 font-bold text-[#07131e] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Send size={16} />
          Enviar lista
        </button>
      )}
      {allowSubmit && selectedCount < 5 && <p className="w-full text-sm text-amber-200">Selecciona al menos 5 jugadores para enviar la lista.</p>}
    </div>
      )}
    </>
  )
}
