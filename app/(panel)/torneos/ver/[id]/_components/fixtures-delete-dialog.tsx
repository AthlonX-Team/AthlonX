'use client'

import type { FixturesVm } from '../_hooks/use-fixtures-section'

// Confirmación antes de eliminar una fecha completa o un enfrentamiento.
export function FixturesDeleteDialog({ vm }: { vm: FixturesVm }) {
  const { deleteDate, deleteMatchId, setDeleteDate, setDeleteMatchId, setDeletedMatchIds, setEditingDate, onDeleteFixture } = vm
  if (deleteDate === null && deleteMatchId === null) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#02070c]/80 p-4 backdrop-blur-md" role="dialog" aria-modal="true">
      <div className="w-full max-w-md rounded-[5px] border border-[#31556b] bg-[#0b1d2c] p-6 text-white shadow-2xl">
        <p className="text-xs font-bold uppercase tracking-[.2em] text-[#b4ff45]">Confirmar eliminación</p>
        <h2 className="mt-2 font-display text-2xl uppercase">¿Seguro que deseas eliminarlo?</h2>
        <p className="mt-3 text-sm leading-6 text-slate-400">{deleteDate !== null ? `Se eliminará la Fecha ${deleteDate} completa.` : 'Se eliminará este enfrentamiento del fixture.'}</p>
        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={() => {
              setDeleteDate(null)
              setDeleteMatchId(null)
            }}
            className="rounded-[5px] border border-[#31556b] px-4 py-3 font-bold text-slate-300"
          >
            No, cancelar
          </button>
          <button
            type="button"
            onClick={() => {
              if (deleteDate !== null) {
                const target = deleteDate
                setDeleteDate(null)
                setEditingDate(null)
                void onDeleteFixture(target)
              } else if (deleteMatchId) {
                setDeletedMatchIds((current) => [...current, deleteMatchId])
                setDeleteMatchId(null)
              }
            }}
            className="rounded-[5px] bg-[#ff7d88] px-4 py-3 font-bold text-[#07131e]"
          >
            Sí, eliminar
          </button>
        </div>
      </div>
    </div>
  )
}
