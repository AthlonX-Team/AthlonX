'use client'

import { Trash2 } from 'lucide-react'
import type { LegacyFixturesVm } from '../_hooks/use-legacy-fixtures-section'

// Botones para eliminar cada fecha, y el diálogo de confirmación antes de hacerlo.
export function LegacyFixturesDates({ vm }: { vm: LegacyFixturesVm }) {
  const { fixtureMatches, canManage, dates, deleteConfirmationDate, setDeleteConfirmationDate, onDeleteFixture } = vm
  return (
    <>
      {canManage && fixtureMatches.length > 0 && (
        <div className="mt-4 rounded-[5px] border border-[#ff7d88]/20 bg-[#ff7d88]/5 p-4">
          <p className="text-sm font-bold text-[#ffb0b7]">Gestionar fechas</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {dates.map((date) => (
              <button
                key={date}
                type="button"
                onClick={() => setDeleteConfirmationDate(date)}
                className="inline-flex cursor-pointer items-center gap-2 rounded-[5px] border border-[#ff7d88]/60 px-3 py-2 text-sm font-bold text-[#ffb0b7] hover:bg-[#ff7d88]/10"
              >
                <Trash2 size={15} />
                Eliminar Fecha {date}
              </button>
            ))}
          </div>
        </div>
      )}
      {deleteConfirmationDate !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#02070c]/80 p-4 backdrop-blur-md" role="dialog" aria-modal="true">
          <div className="w-full max-w-md rounded-[5px] border border-[#31556b] bg-[#0b1d2c] p-6 text-white shadow-2xl">
            <p className="text-xs font-bold uppercase tracking-[.2em] text-[#b4ff45]">Eliminar fixture</p>
            <h2 className="mt-2 font-display text-2xl uppercase">¿Seguro que deseas eliminar este fixture?</h2>
            <p className="mt-3 text-sm leading-6 text-slate-400">Se eliminarán los partidos de la Fecha {deleteConfirmationDate}. Esta acción no solicita contraseña.</p>
            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button type="button" onClick={() => setDeleteConfirmationDate(null)} className="cursor-pointer rounded-[5px] border border-[#31556b] px-4 py-3 font-bold text-slate-300">
                No, cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = deleteConfirmationDate
                  setDeleteConfirmationDate(null)
                  void onDeleteFixture(target)
                }}
                className="cursor-pointer rounded-[5px] bg-[#ff7d88] px-4 py-3 font-bold text-[#07131e]"
              >
                Sí, eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
