'use client'

import { Pencil } from 'lucide-react'
import { useState } from 'react'
import { Button, Card, CardHeader, Select, inputClass } from '../../mi-equipo/ui'
import { LockedFeature } from '../../organizacion/plan-ui/locked-feature'
import { Division } from '../finance-shared'

const money = (value: string) => (value === '' ? null : `$${Number(value).toFixed(2)}`)
const validAmount = (value: string) => /^\d{1,6}(\.\d{1,2})?$/.test(value.trim())

// Una fila de monto: se ve fijo y solo cambia con "Editar", para que una tecla suelta no cambie la cuota.
function AmountRow({
  label,
  saved,
  emptyText,
  allowEmpty,
  onSave,
}: {
  label: string | null
  saved: string
  emptyText: string
  allowEmpty: boolean
  onSave: (value: string) => Promise<boolean>
}) {
  const [draft, setDraft] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const shown = money(saved)

  async function save() {
    if (draft === null) return
    const value = draft.trim()
    if (value === '' ? !allowEmpty : !validAmount(value)) return setError(allowEmpty ? 'Escribe un monto como 25 o 25.50, o déjalo vacío.' : 'Escribe un monto como 25 o 25.50.')
    setSaving(true)
    const ok = await onSave(value)
    setSaving(false)
    if (ok) {
      setDraft(null)
      setError(null)
    }
  }

  return (
    <div className="flex flex-col gap-2 rounded-[14px] border border-[var(--ax-line)] bg-[var(--ax-surface-raised)] p-4">
      {draft === null ? (
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            {label && <p className="text-[13px] font-semibold text-[var(--ax-text-secondary)]">{label}</p>}
            {shown ? (
              <p className="font-display text-[32px] leading-none tabular-nums text-[var(--ax-text)]">
                {shown} <span className="font-sans text-[13px] font-normal text-[var(--ax-muted)]">al mes</span>
              </p>
            ) : (
              <p className="text-sm text-[var(--ax-muted)]">{emptyText}</p>
            )}
          </div>
          <Button variant="secondary" size="sm" icon={Pencil} onClick={() => setDraft(saved)}>
            Editar
          </Button>
        </div>
      ) : (
        <>
          {label && <p className="text-[13px] font-semibold text-[var(--ax-text-secondary)]">{label}</p>}
          <div className="flex flex-wrap gap-2">
            <input
              autoFocus
              className={`${inputClass} flex-1 basis-full sm:basis-0`}
              inputMode="decimal"
              value={draft}
              onChange={(e) => setDraft(e.target.value.replace(',', '.'))}
              onKeyDown={(e) => {
                if (e.key === 'Enter') void save()
                if (e.key === 'Escape') setDraft(null)
              }}
              placeholder={allowEmpty ? 'Vacío: usa la cuota del equipo' : 'Monto mensual'}
              aria-label={`Monto de ${label ?? 'la cuota del equipo'}`}
            />
            <Button variant="secondary" onClick={() => { setDraft(null); setError(null) }} disabled={saving}>
              Cancelar
            </Button>
            <Button variant="primary" onClick={() => void save()} disabled={saving}>
              {saving ? 'Guardando…' : 'Guardar'}
            </Button>
          </div>
          {error && <p role="alert" className="text-[13px] text-[var(--ax-danger-text)]">{error}</p>}
          {!error && <p className="text-[13px] text-[var(--ax-muted)]">El nuevo monto aplica a las cuotas que se marquen desde ahora; las ya pagadas no cambian.</p>}
        </>
      )}
    </div>
  )
}

// Montos de cuota: la del equipo y, con el plan que lo permite, una por división. Se editan con "Editar".
export function CuotasAmounts({
  general,
  perDivision,
  byDivision,
  divisions,
  onSave,
}: {
  general: string
  perDivision: Record<string, string>
  byDivision: boolean
  divisions: Division[]
  onSave: (divisionId: string | null, value: string) => Promise<boolean>
}) {
  return (
    <Card className="flex flex-col gap-3">
      <CardHeader id="monto" title="Cuota del equipo" />
      <AmountRow label={null} saved={general} emptyText="Sin cuota definida" allowEmpty={false} onSave={(value) => onSave(null, value)} />
      <div className="mt-2">
        <CardHeader id="por-division" title="Cuota por división" subtitle={byDivision && divisions.length > 0 ? 'Si una división no tiene monto, paga la cuota del equipo.' : undefined} />
      </div>
      {!byDivision ? (
        <LockedFeature label="Monto distinto por división" />
      ) : divisions.length === 0 ? (
        <p className="text-sm text-[var(--ax-muted)]">El equipo no tiene divisiones.</p>
      ) : (
        divisions.map((d) => (
          <AmountRow key={d.id} label={d.name} saved={perDivision[d.id] ?? ''} emptyText="Usa la cuota del equipo" allowEmpty onSave={(value) => onSave(d.id, value)} />
        ))
      )}
    </Card>
  )
}

const dayOptions = Array.from({ length: 28 }, (_, index) => ({ value: String(index + 1), label: `Día ${index + 1}` }))

// Recordatorio automático de cuota pendiente: el equipo lo activa y elige el día del mes. El cobro en línea está en la pestaña Cobros con Yappy.
export function CuotasSideCards({ reminders, day, onChange }: { reminders: boolean; day: number; onChange: (enabled: boolean, day: number) => void }) {
  return (
    <>
      <Card className="flex flex-col gap-3">
        <CardHeader id="recordatorio" title="Recordatorio de cuota pendiente" />
        <label className="inline-flex cursor-pointer items-center gap-3 text-sm text-[var(--ax-text)]">
          <input type="checkbox" className="peer sr-only" checked={reminders} onChange={(e) => onChange(e.target.checked, day)} />
          <span
            className={[
              'relative h-6 w-11 rounded-full bg-[var(--ax-line-strong)] transition-colors after:absolute after:left-[3px] after:top-[3px] after:h-[18px] after:w-[18px] after:rounded-full',
              'after:bg-[var(--ax-text)] after:transition-transform peer-checked:bg-[var(--ax-accent)] peer-checked:after:translate-x-5 peer-checked:after:bg-[var(--ax-on-accent)]',
            ].join(' ')}
            aria-hidden="true"
          />
          {reminders ? 'Activado' : 'Desactivado'}
        </label>
        {reminders && (
          <div className="max-w-[200px]">
            <Select label="Día del mes" value={String(day)} onChange={(value) => onChange(true, Number(value))} options={dayOptions} />
          </div>
        )}
        <p className="text-[13px] text-[var(--ax-muted)]">
          {reminders
            ? `El día ${day} de cada mes, a las 9:00 a. m., se avisa a quienes tienen la cuota del mes pendiente. Cada jugador recibe un solo aviso por mes y ve solo el estado de su cuota.`
            : 'No se envían avisos de cuota pendiente.'}
        </p>
      </Card>
    </>
  )
}
