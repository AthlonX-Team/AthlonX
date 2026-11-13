'use client'

import { Users, X } from 'lucide-react'

// Encabezado de equipos y plantillas: contador y botones para invitar o expulsar equipos (en edición).
export function TeamsSectionHeader({
  count,
  canManage,
  editMode,
  showAdd,
  setShowAdd,
  showRemove,
  setShowRemove,
}: {
  count: number
  canManage: boolean
  editMode: boolean
  showAdd: boolean
  setShowAdd: (value: boolean) => void
  showRemove: boolean
  setShowRemove: (value: boolean) => void
}) {
  return (
  <div className="flex flex-col gap-4 border-b border-white/10 pb-5 sm:flex-row sm:items-end sm:justify-between">
    <div>
      <p className="text-xs font-bold uppercase tracking-[.2em] text-[#b4ff45]">Participantes</p>
      <h2 className="mt-2 font-display text-3xl uppercase">Equipos y plantillas</h2>
      <p className="mt-2 text-sm text-slate-400">Despliega un equipo y pulsa una fecha para consultar los jugadores convocados de esa jornada.</p>
    </div>
    <div className="flex flex-wrap items-center gap-2">
      <span className="rounded-[5px] border border-[#31556b] px-3 py-2 text-xs font-bold text-slate-300">{count} equipos</span>
      {canManage && editMode && (
        <>
          <button
            type="button"
            onClick={() => {
              setShowAdd(!showAdd)
              setShowRemove(false)
            }}
            className="inline-flex cursor-pointer items-center gap-2 rounded-[5px] bg-[#b4ff45] px-3 py-2 text-xs font-bold text-[#07131e]"
          >
            <Users size={15} />
            Invitar equipo
          </button>
          <button
            type="button"
            onClick={() => {
              setShowRemove(!showRemove)
              setShowAdd(false)
            }}
            className="inline-flex cursor-pointer items-center gap-2 rounded-[5px] border border-[#ff7d88]/50 px-3 py-2 text-xs font-bold text-[#ff9ca5]"
          >
            <X size={15} />
            Expulsar
          </button>
        </>
      )}
    </div>
  </div>
  )
}
