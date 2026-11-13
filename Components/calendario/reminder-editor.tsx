'use client'

import { decodeRule, encodeRule, ReminderRule, UNTIL_CONFIRMED } from '../../lib/reminders'

type ReminderEditorProps = {
  rules: number[]
  onChange: (rules: number[]) => void
  // null = sin límite (Pro o organización sin tope); 1 = plan Free.
  limit: number | null
  limitNote?: string
}

const inputClass = 'h-10 rounded-[10px] border border-[var(--ax-line-strong)] bg-[var(--ax-surface-sunken)] px-3 text-sm text-[var(--ax-text)] outline-none focus:border-[var(--ax-accent-text)]'

function Segment({ active, label, onClick, disabled = false }: { active: boolean; label: string; onClick: () => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      disabled={disabled}
      aria-pressed={active}
      onClick={onClick}
      className={[
        'h-9 cursor-pointer rounded-[10px] border px-3 text-[13px] font-semibold transition disabled:cursor-not-allowed disabled:opacity-50',
        active ? 'border-[var(--ax-accent-text)] bg-[var(--ax-accent)] text-[var(--ax-on-accent)]' : 'border-[var(--ax-line-strong)] text-[var(--ax-muted)] hover:text-[var(--ax-text)]',
      ].join(' ')}
    >
      {label}
    </button>
  )
}

// Recordatorio por defecto: apagado. Al activarlo, se propone un día antes a las 20:00, que la persona puede cambiar.
const defaultOn: ReminderRule = { kind: 'day_before', days: 1, time: '20:00' }

export function ReminderEditor({ rules, onChange, limit, limitNote }: ReminderEditorProps) {
  const canAdd = limit === null || rules.length < limit

  function update(index: number, rule: ReminderRule) {
    const next = rules.map((code, i) => (i === index ? encodeRule(rule) : code))
    onChange(next)
  }

  function remove(index: number) {
    onChange(rules.filter((_, i) => i !== index))
  }

  if (rules.length === 0) {
    return (
      <div className="space-y-2">
        <div className="flex flex-wrap gap-2">
          <Segment active label="Desactivado" onClick={() => undefined} />
          <Segment active={false} label="Activar recordatorio" onClick={() => onChange([encodeRule(defaultOn)])} />
        </div>
        {limitNote && <p className="text-xs text-[var(--ax-muted)]">{limitNote}</p>}
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {rules.map((code, index) => {
        const rule = decodeRule(code)
        const kind: 'offset' | 'day_before' | 'until_confirmed' = rule.kind
        return (
          <div key={`${code}-${index}`} className="rounded-[10px] border border-[var(--ax-line)] p-3">
            <div className="flex flex-wrap items-center gap-2">
              <Segment active={kind === 'day_before'} label="Día antes a una hora" onClick={() => update(index, { kind: 'day_before', days: 1, time: '20:00' })} />
              <Segment active={kind === 'offset'} label="Antes del evento" onClick={() => update(index, { kind: 'offset', amount: 1, unit: 'hours' })} />
              <Segment active={false} label="Hasta confirmar (próximamente)" disabled onClick={() => undefined} />
              <button type="button" onClick={() => remove(index)} className="ml-auto cursor-pointer text-[13px] font-semibold text-[var(--ax-muted)] hover:text-[var(--ax-text)]">
                Quitar
              </button>
            </div>

            {rule.kind === 'day_before' && (
              <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-[var(--ax-text)]">
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={rule.days}
                  aria-label="Días antes"
                  onChange={(e) => update(index, { ...rule, days: Math.min(30, Math.max(1, Number(e.target.value) || 1)) })}
                  className={`${inputClass} w-20`}
                />
                <span>día(s) antes, a las</span>
                <input type="time" value={rule.time} aria-label="Hora del recordatorio" onChange={(e) => e.target.value && update(index, { ...rule, time: e.target.value })} className={inputClass} />
              </div>
            )}

            {rule.kind === 'offset' && (
              <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-[var(--ax-text)]">
                <input
                  type="number"
                  min={1}
                  value={rule.amount}
                  aria-label="Cantidad"
                  onChange={(e) => update(index, { ...rule, amount: Math.max(1, Number(e.target.value) || 1) })}
                  className={`${inputClass} w-24`}
                />
                <select value={rule.unit} aria-label="Unidad" onChange={(e) => update(index, { ...rule, unit: e.target.value as 'minutes' | 'hours' | 'days' | 'weeks' })} className={inputClass}>
                  <option value="minutes">minutos</option>
                  <option value="hours">horas</option>
                  <option value="days">días</option>
                  <option value="weeks">semanas</option>
                </select>
                <span>antes del inicio</span>
              </div>
            )}

            {rule.kind === 'until_confirmed' && <p className="mt-3 text-xs text-[var(--ax-muted)]">Se enviará cuando las asistencias estén disponibles.</p>}
          </div>
        )
      })}

      <div className="flex flex-wrap items-center gap-2">
        {canAdd ? <Segment active={false} label="+ Agregar recordatorio" onClick={() => onChange([...rules, encodeRule(defaultOn)])} /> : null}
        <button type="button" onClick={() => onChange([])} className="cursor-pointer text-[13px] font-semibold text-[var(--ax-muted)] hover:text-[var(--ax-text)]">
          Desactivar
        </button>
      </div>
      {limitNote && <p className="text-xs text-[var(--ax-muted)]">{limitNote}</p>}
      {limit !== null && !canAdd && (
        <p className="text-xs text-[var(--ax-muted)]">
          Tu plan permite {limit} recordatorio{limit === 1 ? '' : 's'} por evento.
        </p>
      )}
    </div>
  )
}

export { UNTIL_CONFIRMED }
