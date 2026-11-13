'use client'

import { useState } from 'react'
import { Search, X } from 'lucide-react'
import { Discipline } from './types'
import { normalizeText } from './utils'

export function DisciplinePicker({ disciplines, selected, onChange, emptyMessage }: { disciplines: Discipline[]; selected: string[]; onChange: (ids: string[]) => void; emptyMessage: string }) {
  const [query, setQuery] = useState('')
  const normalizedQuery = normalizeText(query.trim())
  const visible = disciplines.filter((discipline) => normalizeText(discipline.name).includes(normalizedQuery))
  const selectedDisciplines = disciplines.filter((discipline) => selected.includes(discipline.id))

  function toggle(id: string) {
    onChange(selected.includes(id) ? selected.filter((currentId) => currentId !== id) : [...selected, id])
  }

  return (
    <fieldset className="space-y-3">
      <legend className="text-[13px] font-semibold text-[var(--ax-text-secondary)]">
        Disciplinas que representa <span className="font-normal text-[var(--ax-muted)]">({selected.length} seleccionadas)</span>
      </legend>

      {selectedDisciplines.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {selectedDisciplines.map((discipline) => (
            <span
              key={discipline.id}
              className="inline-flex items-center gap-1 rounded-full border border-[var(--ax-accent-line)] bg-[var(--ax-accent-soft)] py-1 pl-3 pr-1 text-xs font-semibold text-[var(--ax-text)]"
            >
              {discipline.name}
              <button
                type="button"
                aria-label={`Quitar ${discipline.name}`}
                onClick={() => toggle(discipline.id)}
                className="inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded-full transition hover:bg-[var(--ax-hover)]"
              >
                <X size={12} aria-hidden="true" />
              </button>
            </span>
          ))}
        </div>
      )}

      {disciplines.length > 6 && (
        <div className="relative">
          <Search size={16} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ax-accent-text)]" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar disciplina"
            aria-label="Buscar disciplina"
            className={'h-10 w-full rounded-[10px] border border-[var(--ax-line-strong)] bg-[var(--ax-surface-sunken)] pl-9 pr-3 text-sm text-[var(--ax-text)] ' +
              'outline-none transition placeholder:text-[var(--ax-muted)] focus:border-[var(--ax-accent-text)]'}
          />
        </div>
      )}

      <div className="max-h-56 overflow-y-auto overscroll-contain rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface-sunken)] p-1.5">
        {!disciplines.length && <p className="px-2 py-3 text-xs leading-5 text-[var(--ax-warning-text)]">{emptyMessage}</p>}
        {disciplines.length > 0 && !visible.length && <p className="px-2 py-3 text-xs text-[var(--ax-muted)]">No encontramos disciplinas con ese nombre.</p>}
        <div className="grid gap-1.5 sm:grid-cols-2">
          {visible.map((discipline) => {
            const checked = selected.includes(discipline.id)
            return (
              <label
                key={discipline.id}
                className={[
                  'flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border px-3 text-sm transition-colors',
                  checked ? 'border-[var(--ax-accent-line)] bg-[var(--ax-accent-soft)] text-[var(--ax-text)]' : 'border-[var(--ax-line)] text-[var(--ax-text-secondary)] hover:bg-[var(--ax-hover)]',
                ].join(' ')}
              >
                <input type="checkbox" checked={checked} onChange={() => toggle(discipline.id)} className="accent-[var(--ax-accent)]" />
                {discipline.name}
              </label>
            )
          })}
        </div>
      </div>
    </fieldset>
  )
}
