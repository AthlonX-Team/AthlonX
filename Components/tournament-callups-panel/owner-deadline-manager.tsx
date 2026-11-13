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
      <div className="rounded-[5px] border border-[#29485d] bg-[#07131e] p-4 sm:p-5">
        <StyledSelect
          label="Fecha o jornada"
          value={String(selectedFixture?.dateNumber || selectedDateNumber || '')}
          onChange={(value) => setSelectedDateNumber(Number(value))}
          options={fixtureDates.map((fixture) => ({ value: String(fixture.dateNumber), label: formatFixtureDate(fixture) }))}
        />
      </div>
      <CountdownCard deadline={deadline} label="Tiempo restante para el cierre" />
      <div className="rounded-[5px] border border-[#29485d] bg-[#07131e] p-4 sm:p-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.18em] text-[#b4ff45]">Configuración del organizador</p>
            <h3 className="mt-2 text-xl font-bold">Cierre de la Fecha {selectedFixture?.dateNumber || ''}</h3>
            <p className="mt-2 text-sm leading-6 text-slate-400">Define la hora exacta hasta la que los clubes y entrenadores podrán editar sus convocatorias.</p>
          </div>
          <span
            className={[
              'rounded-[5px] border px-3 py-2 text-xs font-bold uppercase',
              status === 'Bloqueada' ? 'border-red-400/40 bg-red-400/10 text-red-200' : 'border-[#b4ff45]/40 bg-[#b4ff45]/10 text-[#dfffba]',
            ].join(' ')}
          >
            {status}
          </span>
        </div>
        <label className="mt-5 block text-sm font-semibold text-slate-200">
          Fecha y hora de bloqueo
          <input
            type="datetime-local"
            value={deadlineDraft}
            onChange={(event) => setDeadlineDraft(event.target.value)}
            className="mt-2 w-full rounded-[5px] border border-[#31556b] bg-[#0d2232] px-3 py-3 text-white outline-none focus:border-[#b4ff45]"
          />
        </label>
        <button
          type="button"
          onClick={onSave}
          disabled={saving || !deadlineDraft || !selectedFixture}
          className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-[5px] bg-[#b4ff45] px-4 py-3 text-sm font-bold text-[#07131e] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Save size={16} />
          {saving ? 'Guardando...' : 'Guardar cierre'}
        </button>
      </div>
      <p className="rounded-[5px] border border-white/10 bg-[#07131e] p-4 text-sm text-slate-400">
        El cierre se aplica a toda la jornada seleccionada. Después de esa hora, las listas quedarán bloqueadas automáticamente.
      </p>
    </div>
  )
}
