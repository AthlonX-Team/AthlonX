'use client'

import { StyledSelect } from '../styled-select'
import { CountdownCard } from './countdown-card'
import { FixtureDate } from './types'
import { formatFixtureDate } from './utils'

export function ReadOnlyCallups({
  fixtureDates,
  selectedFixture,
  selectedDateNumber,
  setSelectedDateNumber,
  deadline,
}: {
  fixtureDates: FixtureDate[]
  selectedFixture: FixtureDate | null
  selectedDateNumber: number
  setSelectedDateNumber: (value: number) => void
  deadline: string | null
}) {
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
      <CountdownCard deadline={deadline} label="Tiempo restante para editar convocatorias" />
      <p className="rounded-[5px] border border-[var(--ax-line)] bg-[var(--ax-surface-sunken)] p-4 text-sm text-[var(--ax-muted)]">
        La edición de jugadores se realiza desde la sección <strong className="text-[var(--ax-accent-text)]">Mi equipo</strong>. Aquí solo se consulta el tiempo de cierre de la jornada.
      </p>
    </div>
  )
}
