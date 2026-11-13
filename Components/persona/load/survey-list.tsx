'use client'

import { ClipboardList, Pencil, Trash2 } from 'lucide-react'
import { Badge, Button, EmptyState } from '../../mi-equipo/ui'
import { frequencyLabels } from './constants'
import type { useCoachLoad } from './use-coach-load'

type Vista = ReturnType<typeof useCoachLoad>

// Encuestas del equipo: se abren para ver respuestas, se editan o se borran con confirmación en línea.
export function SurveyList({ vm }: { vm: Vista }) {
  const { surveys, openSurvey, toggleSurvey, startEdit, confirmDelete, setConfirmDelete, removeSurvey } = vm

  if (surveys.length === 0) {
    return (
      <div className="mt-4">
        <EmptyState icon={ClipboardList} title="Sin encuestas" description="Crea la primera encuesta de esfuerzo del equipo." />
      </div>
    )
  }

  return (
    <ul className="mt-4 grid gap-2">
      {surveys.map((s) => (
        <li key={s.id} className={`rounded-[12px] border bg-[var(--ax-surface)] p-3 transition-colors ${openSurvey === s.id ? 'border-[var(--ax-accent-line)]' : 'border-[var(--ax-line)]'}`}>
          <div className="flex items-center gap-2">
            <button type="button" aria-expanded={openSurvey === s.id} onClick={() => toggleSurvey(s.id)} className="flex min-w-0 flex-1 cursor-pointer items-center justify-between gap-3 text-left">
              <span className="truncate text-sm font-semibold text-[var(--ax-text)]">{s.title}</span>
              <Badge tone={s.kind === 'fija' ? 'success' : 'neutral'}>{s.kind === 'fija' ? `Fija · ${frequencyLabels[s.frequency ?? ''] ?? ''}` : 'No fija'}</Badge>
            </button>
            <button
              type="button"
              aria-label={`Editar ${s.title}`}
              title="Editar"
              onClick={() => void startEdit(s.id)}
              className={[
                'shrink-0 cursor-pointer rounded-[10px] border border-[var(--ax-line)] p-2 text-[var(--ax-muted)] transition-colors',
                'hover:border-[var(--ax-line-strong)] hover:text-[var(--ax-text)]',
              ].join(' ')}
            >
              <Pencil size={16} aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label={`Eliminar ${s.title}`}
              title="Eliminar"
              onClick={() => setConfirmDelete(confirmDelete === s.id ? null : s.id)}
              className={[
                'shrink-0 cursor-pointer rounded-[10px] border border-[var(--ax-line)] p-2 text-[var(--ax-muted)] transition-colors',
                'hover:border-[var(--ax-danger-text)] hover:text-[var(--ax-danger-text)]',
              ].join(' ')}
            >
              <Trash2 size={16} aria-hidden="true" />
            </button>
          </div>
          {confirmDelete === s.id && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface-sunken)] p-3">
              <p className="text-sm text-[var(--ax-text-secondary)]">¿Eliminar «{s.title}»? Se borran también sus periodos y las respuestas enviadas. No se puede deshacer.</p>
              <div className="flex gap-2">
                <Button variant="secondary" onClick={() => setConfirmDelete(null)}>
                  Cancelar
                </Button>
                <Button variant="danger" onClick={() => void removeSurvey(s.id)}>
                  Eliminar
                </Button>
              </div>
            </div>
          )}
        </li>
      ))}
    </ul>
  )
}
