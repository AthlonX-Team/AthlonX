'use client'

import { Layers3 } from 'lucide-react'
import type { TeamdivisionsettingsVm } from '../hooks/team-division-settings-vm'
import { DivisionDetail } from './division-detail'
import { DivisionTabs } from './division-tabs'

export function TeamdivisionsettingsBlock1({ vm }: { vm: TeamdivisionsettingsVm }) {
  const { teamId, canManageDivisions, loading, selectedDivision, message } = vm
  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[.2em] text-[#b4ff45]">Perfil deportivo</p>
          <h2 className="mt-2 font-display text-3xl uppercase">Jugadores y cuerpo técnico</h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-400">
            Consulta la plantilla por división y administra los jugadores y las personas que forman parte del cuerpo técnico.
          </p>
        </div>
        <Layers3 className="text-[#b4ff45]" size={26} />
      </div>
      {!teamId ? (
        <p className="mt-7 rounded-2xl border border-dashed border-[#31556b] p-5 text-sm text-slate-400">Este equipo todavía no tiene una cuenta vinculada.</p>
      ) : loading ? (
        <p className="mt-7 rounded-2xl border border-dashed border-[#31556b] p-5 text-sm text-slate-400">Cargando plantilla...</p>
      ) : (
        <>
          <DivisionTabs vm={vm} />
          {selectedDivision ? (
            <DivisionDetail vm={vm} />
          ) : (
            <div className="mt-5 rounded-2xl border border-dashed border-[#31556b] p-6 text-sm text-slate-400">
              {canManageDivisions
                ? 'No hay divisiones configuradas. Activa `Editar` y pulsa `Añadir`.'
                : 'Este equipo todavía no tiene divisiones configuradas. Un directivo debe configurarlas primero.'}
            </div>
          )}
          {message && <p role="status" className="mt-4 rounded-xl bg-[#07131e] px-4 py-3 text-sm font-semibold text-slate-300">{message}</p>}
        </>
      )}
    </>
  )
}
