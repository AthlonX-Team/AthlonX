'use client'

import { FileDown, Pencil, Trash2 } from 'lucide-react'
import type { FixtureGroup, FixturesVm } from '../_hooks/use-fixtures-section'
import { FixtureMatchList } from './fixture-match-list'
import { FixtureNewMatches } from './fixture-new-matches'

// Tarjeta de una fecha: encabezado con sus acciones, lista de partidos y, al editar, los cambios.
export function FixtureDateCard({ vm, fixture, startDate }: { vm: FixturesVm; fixture: FixtureGroup; startDate: string | null }) {
  const { editingDate, deletedMatchIds, canManage, printFixture, startEditing, cancelEditing, setDeleteDate, setDraftDates, draftNewMatches } = vm
  const isEditing = editingDate === fixture.date
  const deletedForDate = deletedMatchIds.filter((id) => fixture.matches.some((match) => match.id === id))
  const visibleMatches = fixture.matches.filter((match) => !deletedForDate.includes(match.id))
  return (
    <article className="rounded-[5px] border border-[#29485d] bg-[#0b1d2c] p-4">
      <div className="flex flex-col justify-between gap-3 border-b border-white/10 pb-4 sm:flex-row sm:items-start">
        <div>
          <p className="text-xs font-bold uppercase tracking-[.2em] text-[#b4ff45]">Fecha {fixture.date}</p>
          {isEditing ? (
            <input
              type="date"
              value={fixture.calendarDate}
              onChange={(event) => setDraftDates((current) => ({ ...current, [String(fixture.date)]: event.target.value }))}
              className="mt-2 rounded-[5px] border border-[#31556b] bg-[#07131e] px-3 py-2 text-sm text-slate-200 outline-none focus:border-[#b4ff45]"
            />
          ) : (
            <p className="mt-2 text-sm capitalize text-slate-300">
              {fixture.calendarDate
                ? new Date(`${fixture.calendarDate}T00:00:00`).toLocaleDateString('es-PA', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
                : 'Fecha por definir'}
            </p>
          )}
        </div>
        <div className="flex flex-col items-stretch gap-2 sm:items-end">
          <button
            type="button"
            onClick={() => printFixture(fixture.date)}
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-[5px] border border-[#31556b] px-3 py-2 text-xs font-bold text-slate-200 hover:border-[#b4ff45]"
          >
            <FileDown size={15} />
            Generar PDF
          </button>
          {canManage && !isEditing && (
            <button
              type="button"
              onClick={() => startEditing(fixture.date)}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-[5px] border border-[#b4ff45]/60 px-3 py-2 text-xs font-bold text-[#dfffba] hover:bg-[#b4ff45]/10"
            >
              <Pencil size={15} />
              Editar
            </button>
          )}
          {canManage && isEditing && (
            <>
              <button type="button" onClick={cancelEditing} className="rounded-[5px] border border-[#31556b] px-3 py-2 text-xs font-bold text-slate-300">
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => setDeleteDate(fixture.date)}
                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-[5px] border border-[#ff7d88]/60 px-3 py-2 text-xs font-bold text-[#ffb0b7] hover:bg-[#ff7d88]/10"
              >
                <Trash2 size={15} />
                Eliminar fecha
              </button>
            </>
          )}
        </div>
      </div>
      <FixtureMatchList vm={vm} matches={visibleMatches} isEditing={isEditing} />
      {isEditing && (
        <FixtureNewMatches vm={vm} fixture={fixture} rows={draftNewMatches[String(fixture.date)] || []} visibleMatches={visibleMatches} deletedForDate={deletedForDate} startDate={startDate} />
      )}
    </article>
  )
}
