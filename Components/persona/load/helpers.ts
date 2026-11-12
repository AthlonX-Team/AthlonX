// Funciones pequeñas de la carga del entrenador: fechas, selección y conversión de encuestas.
import type { DraftQuestion, SurveyForEdit } from './types'

export function toggle<T>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value]
}

export function formatDay(iso: string) {
  return new Date(`${iso}T12:00:00`).toLocaleDateString('es-PA', { weekday: 'short', day: 'numeric', month: 'short' })
}

// La hora programada se guarda en UTC; el campo de fecha y hora se llena en hora de Panamá (UTC-5 todo el año).
export function toPanamaInput(iso: string) {
  const time = new Date(iso).getTime()
  if (Number.isNaN(time)) return ''
  return new Date(time - 5 * 60 * 60 * 1000).toISOString().slice(0, 16)
}

export function toDraft(q: SurveyForEdit['questions'][number]): DraftQuestion {
  return {
    type: q.type,
    label: q.label,
    required: q.required,
    options: q.options ?? [],
    min: q.min === null || q.min === undefined ? '0' : String(q.min),
    max: q.max === null || q.max === undefined ? '10' : String(q.max),
  }
}
