'use client'

import { Save } from 'lucide-react'
import { StyledSelect } from '../styled-select'
import { CountdownCard } from './countdown-card'
import { FixtureDate } from './types'
import { formatFixtureDate, useCountdown } from './utils'

export function OwnerDeadlineManager({
  fixtureDates,
  selectedFixture,
  selectedDateNumber,
  setSelectedDateNumber,
  deadline,
  deadlineDraft,
  setDeadlineDraft,
  saving,
  onSave,
}: {
  fixtureDates: FixtureDate[]
  selectedFixture: FixtureDate | null
  selectedDateNumber: number
  setSelectedDateNumber: (value: number) => void
  deadline: string | null
  deadlineDraft: string
  setDeadlineDraft: (value: string) => void
  saving: boolean
  onSave: () => void
}) {
  const { expired } = useCountdown(deadline)
  const status = !deadline ? 'Sin configurar' : expired ? 'Bloqueada' : 'Abierta'
  return (
    <div className="space-y-5">
      <div className="rounded-[5px] border border-[var(--ax-line)] bg-[var(--ax-surface-sunken)] p-4 sm:p-5">
        <StyledSelect
          label="Fecha o jornada"
          value={String(selectedFixture?.dateNumber || selectedDateNumber || '')}
          onChange={(value) => setSelectedDateNumber(Number(value))}
          options={fixtureDates.map((fixture) => ({ value: String(fixture.dateNumber), label: formatFixtureDate(fixture) }))}
        />
      </div>
      <CountdownCard deadline={deadline} label="Tiempo restante para el cierre" />
      <div className="rounded-[5px] border border-[var(--ax-line)] bg-[var(--ax-surface-sunken)] p-4 sm:p-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.18em] text-[var(--ax-accent-text)]">Configuración del organizador</p>
            <h3 className="mt-2 text-xl font-bold">Cierre de la Fecha {selectedFixture?.dateNumber || ''}</h3>
            <p className="mt-2 text-sm leading-6 text-[var(--ax-muted)]">Define la hora exacta hasta la que los clubes y entrenadores podrán editar sus convocatorias.</p>
          </div>
          <span
            className={[
              'rounded-[5px] border px-3 py-2 text-xs font-bold uppercase',
              status === 'Bloqueada'
                ? 'border-[var(--ax-danger-line)] bg-[var(--ax-danger-soft)] text-[var(--ax-danger-text)]'
                : 'border-[var(--ax-accent-line)] bg-[var(--ax-accent-soft)] text-[var(--ax-accent-text)]',
            ].join(' ')}
          >
            {status}
          </span>
        </div>
        <label className="mt-5 block text-sm font-semibold text-[var(--ax-text)]">
          Fecha y hora de bloqueo
          <input
            type="datetime-local"
            value={deadlineDraft}
            onChange={(event) => setDeadlineDraft(event.target.value)}
            className="mt-2 w-full rounded-[5px] border border-[var(--ax-line-strong)] bg-[var(--ax-surface-raised)] px-3 py-3 text-[var(--ax-text)] outline-none focus:border-[var(--ax-accent)]"
          />
        </label>
        <button
          type="button"
          onClick={onSave}
          disabled={saving || !deadlineDraft || !selectedFixture}
          className={[
            'mt-4 inline-flex cursor-pointer items-center gap-2 rounded-[5px] bg-[var(--ax-accent)] px-4 py-3 text-sm',
            'font-bold text-[var(--ax-on-accent)] disabled:cursor-not-allowed disabled:opacity-50',
          ].join(' ')}
        >
          <Save size={16} />
          {saving ? 'Guardando...' : 'Guardar cierre'}
        </button>
      </div>
      <p className="rounded-[5px] border border-[var(--ax-line)] bg-[var(--ax-surface-sunken)] p-4 text-sm text-[var(--ax-muted)]">
        El cierre se aplica a toda la jornada seleccionada. Después de esa hora, las listas quedarán bloqueadas automáticamente.
      </p>
    </div>
  )
}
