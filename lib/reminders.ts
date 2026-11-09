// Reglas de recordatorio. Cada regla es un número que se guarda en reminder_minutes (ver supabase/reminder-rules-migration.sql):
//   1 .. 99999999                        minutos antes del inicio
//   100000000 + D*10000 + HH*100 + MM    D días antes a las HH:MM (hora de Panamá)
//   >= 200000000                         repetir hasta confirmar (guardado, todavía no se envía)

export const UNTIL_CONFIRMED = 200000000
const DAY_BEFORE_BASE = 100000000

export type ReminderRule =
  | { kind: 'offset'; amount: number; unit: 'minutes' | 'hours' | 'days' | 'weeks' }
  | { kind: 'day_before'; days: number; time: string }
  | { kind: 'until_confirmed' }

const UNIT_MINUTES = { minutes: 1, hours: 60, days: 1440, weeks: 10080 } as const

export function encodeRule(rule: ReminderRule): number {
  if (rule.kind === 'until_confirmed') return UNTIL_CONFIRMED
  if (rule.kind === 'day_before') {
    const [hh, mm] = rule.time.split(':').map(Number)
    return DAY_BEFORE_BASE + rule.days * 10000 + hh * 100 + mm
  }
  return Math.max(1, Math.round(rule.amount * UNIT_MINUTES[rule.unit]))
}

export function decodeRule(code: number): ReminderRule {
  if (code >= UNTIL_CONFIRMED) return { kind: 'until_confirmed' }
  if (code >= DAY_BEFORE_BASE) {
    const rest = code - DAY_BEFORE_BASE
    const days = Math.floor(rest / 10000)
    const hh = Math.floor((rest % 10000) / 100)
    const mm = rest % 100
    return { kind: 'day_before', days, time: `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}` }
  }
  if (code % 10080 === 0) return { kind: 'offset', amount: code / 10080, unit: 'weeks' }
  if (code % 1440 === 0) return { kind: 'offset', amount: code / 1440, unit: 'days' }
  if (code % 60 === 0) return { kind: 'offset', amount: code / 60, unit: 'hours' }
  return { kind: 'offset', amount: code, unit: 'minutes' }
}

export function ruleLabel(code: number): string {
  const rule = decodeRule(code)
  if (rule.kind === 'until_confirmed') return 'Repetir hasta confirmar'
  if (rule.kind === 'day_before') return `${rule.days === 1 ? '1 día antes' : `${rule.days} días antes`} a las ${rule.time}`
  const unitLabel = { minutes: 'minuto', hours: 'hora', days: 'día', weeks: 'semana' }[rule.unit]
  return `${rule.amount} ${unitLabel}${rule.amount === 1 ? '' : 's'} antes`
}

// Tipos de evento que pueden tener un valor por defecto en Mi perfil (las claves son las de event_type).
export const reminderEventTypes = [
  { value: 'training', label: 'Entrenamiento' },
  { value: 'match', label: 'Partido' },
  { value: 'meeting', label: 'Reunión' },
  { value: 'other', label: 'Otro' },
] as const

// Cualquier tipo que no esté en la lista usa «otro».
export function reminderTypeKey(eventType: string) {
  return reminderEventTypes.some((t) => t.value === eventType) ? eventType : 'other'
}
