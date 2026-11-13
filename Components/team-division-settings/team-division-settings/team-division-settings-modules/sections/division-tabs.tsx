'use client'

import { Edit3, Plus, Save, Trash2 } from 'lucide-react'
import type { TeamdivisionsettingsVm } from '../hooks/team-division-settings-vm'

// Pestañas de división con edición: quitar, agregar desde las opciones disponibles, guardar o editar.
export function DivisionTabs({ vm }: { vm: TeamdivisionsettingsVm }) {
  const {
    divisions,
    selectedDivisionId,
    setSelectedDivisionId,
    editing,
    setEditing,
    canManageDivisions,
    showDivisionOptions,
    setShowDivisionOptions,
    availableOptions,
    addDivision,
    removeDivision,
    saveDivisions,
    saving,
  } = vm
  return (
    <div className="mt-5 flex flex-wrap items-center gap-2">
      {divisions.map((division) => (
        <div
          key={division.id}
          className={[
            'flex items-center overflow-hidden rounded-full border',
            selectedDivisionId === division.id ? 'border-[#b4ff45] bg-[#b4ff45] text-[#07131e]' : 'border-[#31556b] bg-[#e8e8e8] text-[#07131e]',
          ].join(' ')}
        >
          <button type="button" onClick={() => setSelectedDivisionId(division.id)} className="cursor-pointer px-4 py-1.5 text-xs font-bold">
            {division.name}
          </button>
          {editing && canManageDivisions && (
            <button
              type="button"
              onClick={() => removeDivision(division.id)}
              aria-label={`Eliminar ${division.name}`}
              className="cursor-pointer border-l border-[#07131e]/20 px-2 py-1.5 hover:bg-red-300"
            >
              <Trash2 size={13} />
            </button>
          )}
        </div>
      ))}
      {editing && canManageDivisions && availableOptions.length > 0 && (
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowDivisionOptions((current) => !current)}
            className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#31556b] px-4 py-1.5 text-xs font-bold text-slate-200 hover:border-[#b4ff45] hover:text-[#b4ff45]"
          >
            <Plus size={13} />
            Añadir
          </button>
          {showDivisionOptions && (
            <div className="absolute left-0 top-9 z-20 w-56 overflow-hidden rounded-xl border border-[#31556b] bg-[#0d2232] p-2 shadow-2xl">
              {availableOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => addDivision(option.value)}
                  className="block w-full cursor-pointer rounded-lg px-3 py-2 text-left text-sm font-semibold text-slate-200 hover:bg-[#b4ff45]/15 hover:text-[#b4ff45]"
                >
                  {option.value}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
      {canManageDivisions &&
        (editing ? (
          <button
            type="button"
            onClick={() => void saveDivisions()}
            disabled={saving}
            className="ml-auto inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#b4ff45] px-4 py-1.5 text-xs font-bold text-[#07131e] disabled:cursor-wait disabled:opacity-60"
          >
            <Save size={13} />
            {saving ? 'Guardando...' : 'Guardar'}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="ml-auto inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#b4ff45] px-4 py-1.5 text-xs font-bold text-[#07131e]"
          >
            <Edit3 size={13} />
            Editar
          </button>
        ))}
    </div>
  )
}
