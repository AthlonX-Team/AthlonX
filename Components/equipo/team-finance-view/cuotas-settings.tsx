'use client'

import { Button, Card, CardHeader, inputClass } from '../../mi-equipo/ui'
import { LockedFeature } from '../../organizacion/plan-ui/locked-feature'
import { Chip } from '../../organizacion/plan-ui/chip'
import { Division } from '../finance-shared'

// Montos de cuota: la del equipo y, con el plan que lo permite, una por división.
export function CuotasAmounts({
  general,
  setGeneral,
  perDivision,
  setPerDivision,
  byDivision,
  divisions,
  onSave,
}: {
  general: string
  setGeneral: (value: string) => void
  perDivision: Record<string, string>
  setPerDivision: (value: Record<string, string>) => void
  byDivision: boolean
  divisions: Division[]
  onSave: (divisionId: string | null, value: string) => void
}) {
  return (
    <Card className="flex flex-col gap-3">
      <CardHeader id="monto" title="Cuota del equipo" />
      <div className="flex gap-2">
        <input className={inputClass} inputMode="decimal" value={general} onChange={(e) => setGeneral(e.target.value)} placeholder="Monto mensual" />
        <Button variant="secondary" onClick={() => onSave(null, general)}>
          Guardar
        </Button>
      </div>
      <CardHeader id="por-division" title="Cuota por división" />
      {!byDivision ? (
        <LockedFeature label="Monto distinto por división" />
      ) : divisions.length === 0 ? (
        <p className="text-sm text-[var(--ax-muted)]">El equipo no tiene divisiones.</p>
      ) : (
        divisions.map((d) => (
          <div key={d.id} className="flex items-center gap-2">
            <span className="w-32 shrink-0 text-sm text-[var(--ax-text)]">{d.name}</span>
            <input
              className={inputClass}
              inputMode="decimal"
              value={perDivision[d.id] ?? ''}
              onChange={(e) => setPerDivision({ ...perDivision, [d.id]: e.target.value })}
              placeholder="Usa la cuota del equipo"
            />
            <Button variant="secondary" onClick={() => onSave(d.id, perDivision[d.id] ?? '')}>
              Guardar
            </Button>
          </div>
        ))
      )}
    </Card>
  )
}

// Recordatorio automático de cuota pendiente y el cobro en línea (próximamente).
export function CuotasSideCards({ reminders, toggleReminders }: { reminders: boolean; toggleReminders: (value: boolean) => void }) {
  return (
    <>
      <Card className="flex flex-col gap-3">
        <CardHeader id="recordatorio" title="Recordatorio de cuota pendiente" />
        <label className="inline-flex cursor-pointer items-center gap-3 text-sm text-[var(--ax-text)]">
          <input type="checkbox" className="peer sr-only" checked={reminders} onChange={(e) => void toggleReminders(e.target.checked)} />
          <span
            className={[
              'relative h-6 w-11 rounded-full bg-[var(--ax-line-strong)] transition-colors after:absolute after:left-[3px] after:top-[3px] after:h-[18px] after:w-[18px] after:rounded-full',
              'after:bg-[var(--ax-text)] after:transition-transform peer-checked:bg-[var(--ax-accent)] peer-checked:after:translate-x-5 peer-checked:after:bg-[var(--ax-on-accent)]',
            ].join(' ')}
            aria-hidden="true"
          />
          {reminders ? 'Activado' : 'Desactivado'}
        </label>
        <p className="text-[13px] text-[var(--ax-muted)]">
          Se envía desde el día 5 de cada mes a quienes tienen la cuota pendiente. Cada jugador ve solo el estado de su cuota.
        </p>
      </Card>
      <Card className="flex flex-col gap-3">
        <CardHeader id="cobro-linea" title="Cobro en línea" />
        <p className="text-[13px] text-[var(--ax-muted)]">Cobro de cuotas con tarjeta o transferencia.</p>
        <div>
          <Chip tone="violet">Próximamente</Chip>
        </div>
      </Card>
    </>
  )
}
