'use client'

import { Search, X } from 'lucide-react'
import { Dispatch, SetStateAction } from 'react'
import { FieldLabel, cx, inputClass } from './ui'
import { InviteCandidate, InviteCandidates } from './invite-candidates'

// Buscador de personas para invitar: se escribe el nombre o el código y se elige una persona de la lista.
export function InvitePersonSearch({
  selected,
  query,
  setQuery,
  setSelected,
  setMessage,
  searching,
  candidates,
  taken,
}: {
  selected: InviteCandidate | null
  query: string
  setQuery: (value: string) => void
  setSelected: Dispatch<SetStateAction<InviteCandidate | null>>
  setMessage: (value: { tone: 'success' | 'danger'; text: string } | null) => void
  searching: boolean
  candidates: InviteCandidate[]
  taken: Set<string>
}) {
  return (
  <div className="relative mt-3">
    <label className="block">
      <FieldLabel>Persona registrada en AthlonX</FieldLabel>
      <span className="relative block">
        <Search size={16} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ax-muted)]" />
        <input
          value={selected ? selected.full_name : query}
          onChange={(event) => {
            setSelected(null)
            setQuery(event.target.value)
            setMessage(null)
          }}
          placeholder="Nombre, @usuario o código AthlonX"
          className={cx(inputClass, 'pl-9')}
          autoComplete="off"
        />
        {selected && (
          <button
            type="button"
            onClick={() => setSelected(null)}
            aria-label="Quitar persona"
            className="absolute right-2 top-1/2 flex h-6 w-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-[var(--ax-muted)] hover:text-[var(--ax-text)]"
          >
            <X size={14} />
          </button>
        )}
      </span>
    </label>
    {!selected && query.trim() && (
      <div className={[
        'ax-drop-in absolute left-0 right-0 z-40 mt-2 max-h-72 overflow-y-auto rounded-xl border border-[var(--ax-line-strong)]',
        'bg-[var(--ax-surface-raised)] p-1.5 shadow-[var(--ax-shadow-pop)]',
      ].join(' ')}>
        <InviteCandidates
          searching={searching}
          candidates={candidates}
          taken={taken}
          onPick={(candidate) => {
            setSelected(candidate)
            setQuery('')
          }}
        />
      </div>
    )}
  </div>
  )
}
