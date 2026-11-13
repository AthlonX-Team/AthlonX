'use client'

import type { FixtureListVm } from '../_hooks/fixture-list-vm'
import { axBtnOutline, axField } from './ax-classes'

// Recesos de una fecha: en lectura muestran su hora; en edición se cambian, se agregan o se quitan.
export function FixtureRecessPanel({
  vm,
  fixture,
  isEditing,
  recesses,
}: {
  vm: FixtureListVm
  fixture: FixtureListVm['fixtureGroups'][number]
  isEditing: boolean
  recesses: { id: string; time: string | null }[]
}) {
  const { setDraftRecesses, addRecess, removeRecess } = vm
  return (
    <div className="mt-5 rounded-[14px] border border-[var(--ax-line)] bg-[var(--ax-surface-raised)] p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[.12em] text-[var(--ax-accent-text)]">Recesos</p>
          <p className="mt-1 text-[13px] text-[var(--ax-muted)]">Define la hora de cada descanso de esta fecha.</p>
        </div>
        {isEditing && (
          <button type="button" onClick={() => addRecess(fixture.date)} className={axBtnOutline}>
            Añadir receso
          </button>
        )}
      </div>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {recesses.map((recess, index) => (
          <div key={recess.id} className="flex flex-wrap items-center gap-3 rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface)] px-3.5 py-2.5">
            <span className="min-w-24 text-sm font-semibold text-[var(--ax-text)]">Receso {index + 1}</span>
            {isEditing ? (
              <input
                type="time"
                value={recess.time || ''}
                onChange={(event) =>
                  setDraftRecesses((current) => ({
                    ...current,
                    [String(fixture.date)]: recesses.map((item) => (item.id === recess.id ? { ...item, time: event.target.value || null } : item)),
                  }))
                }
                className={axField}
              />
            ) : (
              <span className="text-sm text-[var(--ax-muted)]">{recess.time ? recess.time.slice(0, 5) : 'Hora por definir'}</span>
            )}
            {isEditing && index > 0 && (
              <button type="button" onClick={() => removeRecess(fixture.date, recess.id)} className="ml-auto text-xs font-bold text-[var(--ax-danger-text)]">
                Quitar
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
