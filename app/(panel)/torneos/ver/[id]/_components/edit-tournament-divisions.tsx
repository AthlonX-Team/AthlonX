'use client'

import { X } from 'lucide-react'
import { axBtnPrimary, axField } from './ax-classes'
import { normalizeDivisionName } from '../_lib/tournament-utils'

// Divisiones que pueden inscribirse en el torneo: se agregan desde la lista y se quitan con su etiqueta.
export function EditTournamentDivisions({
  selectedDivisionNames,
  setSelectedDivisionNames,
  divisionToAdd,
  setDivisionToAdd,
  divisionOptions,
  addDivision,
}: {
  selectedDivisionNames: string[]
  setSelectedDivisionNames: (names: string[]) => void
  divisionToAdd: string
  setDivisionToAdd: (name: string) => void
  divisionOptions: string[]
  addDivision: () => void
}) {
  return (
    <section id="tor-divisiones" className="scroll-mt-6 rounded-[20px] border border-[var(--ax-line)] bg-[var(--ax-surface)] p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[.12em] text-[var(--ax-accent-text)]">Categorías del torneo</p>
          <h3 className="mt-1.5 font-display text-2xl uppercase leading-none text-[var(--ax-text)]">Divisiones participantes</h3>
          <p className="mt-2 text-[13px] text-[var(--ax-muted)]">Selecciona las divisiones que podrán inscribirse en este torneo.</p>
        </div>
        <span className="rounded-[10px] border border-[var(--ax-line)] px-3 py-1.5 text-xs font-bold text-[var(--ax-text-secondary)]">
          {selectedDivisionNames.length} divisiones
        </span>
      </div>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <select value={divisionToAdd} onChange={(event) => setDivisionToAdd(event.target.value)} className={`min-w-0 flex-1 cursor-pointer ${axField}`}>
          <option value="">Seleccionar división</option>
          {divisionOptions
            .filter((name) => !selectedDivisionNames.some((selected) => normalizeDivisionName(selected) === normalizeDivisionName(name)))
            .map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
        </select>
        <button type="button" onClick={addDivision} disabled={!divisionToAdd} className={`${axBtnPrimary} disabled:cursor-not-allowed disabled:opacity-50`}>
          Agregar división
        </button>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {selectedDivisionNames.map((name) => (
          <span
            key={name}
            className="inline-flex items-center gap-2 rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface-raised)] px-3 py-2 text-[13px] font-semibold text-[var(--ax-text)]"
          >
            {name}
            <button
              type="button"
              onClick={() => setSelectedDivisionNames(selectedDivisionNames.filter((current) => current !== name))}
              className="cursor-pointer text-[var(--ax-danger-text)]"
              aria-label={`Quitar división ${name}`}
            >
              <X size={14} />
            </button>
          </span>
        ))}
        {!selectedDivisionNames.length && <p className="text-[13px] text-[var(--ax-muted)]">No hay divisiones seleccionadas.</p>}
      </div>
    </section>
  )
}
