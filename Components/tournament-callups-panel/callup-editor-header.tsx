'use client'

import { FileDown } from 'lucide-react'
import { statusLabels } from './utils'
import { CallupEditorV2Props } from './types'

// Cabecera de la lista: equipo, fecha, estado de la convocatoria y botón de PDF.
type HeaderProps = Pick<CallupEditorV2Props, 'selectedTeam' | 'selectedFixture' | 'selectedCallup' | 'onPrint'>

export function CallupEditorHeader({ selectedTeam, selectedFixture, selectedCallup, onPrint }: HeaderProps) {
  if (!selectedTeam || !selectedFixture) return null
  const dateText = selectedFixture.calendarDate
    ? ` · ${new Intl.DateTimeFormat('es-PA', { dateStyle: 'long' }).format(new Date(`${selectedFixture.calendarDate}T12:00:00`))}`
    : ''
  return (
  <div className="flex flex-col justify-between gap-3 border-b border-[var(--ax-line)] pb-4 sm:flex-row sm:items-start">
    <div>
      <p className="text-xs font-bold uppercase tracking-[.18em] text-[var(--ax-accent-text)]">{selectedTeam.division_name}</p>
      <h3 className="mt-1 text-2xl font-bold">{selectedTeam.name}</h3>
      <p className="mt-1 text-sm capitalize text-[var(--ax-muted)]">
        Fecha {selectedFixture.dateNumber}
        {dateText}
      </p>
    </div>
    <div className="flex flex-wrap gap-2 self-start">
      <span className="inline-flex items-center gap-2 rounded-[5px] border border-[var(--ax-line-strong)] px-3 py-2 text-xs font-bold text-[var(--ax-text-secondary)]">
        {selectedCallup ? statusLabels[selectedCallup.status] || selectedCallup.status : 'Pendiente'}
      </span>
      <button
        type="button"
        onClick={onPrint}
        className="inline-flex cursor-pointer items-center gap-2 rounded-[5px] border border-[var(--ax-line-strong)] px-3 py-2 text-xs font-bold text-[var(--ax-text)] hover:border-[var(--ax-accent)]"
      >
        <FileDown size={15} />
        PDF
      </button>
    </div>
  </div>
  )
}
