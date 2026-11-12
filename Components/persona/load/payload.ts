// Arma lo que se envía al servidor (programación y preguntas) y valida antes de enviar.
import { choiceTypes, usesActivities, usesDates } from './constants'
import type { DraftQuestion, FormState, Program, Schedule } from './types'

// Programación lista para guardar, o el aviso de lo que falta.
export function buildSchedulePayload(form: FormState, schedule: Schedule, program: Program): { error?: string; payload?: Record<string, unknown> } {
  const limit = { open_hours: schedule.openHours }
  if (form.kind === 'no_fija') {
    if (!program.later) return { payload: limit }
    if (!program.at) return { error: 'Elige la fecha y hora de envío.' }
    // La hora se captura en Panamá, que está en UTC-5 todo el año.
    const at = new Date(`${program.at}:00-05:00`)
    if (Number.isNaN(at.getTime()) || at.getTime() <= Date.now()) return { error: 'La hora de envío tiene que ser en el futuro.' }
    return { payload: { ...limit, at: at.toISOString() } }
  }
  const f = form.frequency
  if (f === 'semanal' && schedule.weekdays.length === 0) return { error: 'Elige al menos un día de la semana.' }
  if (f === 'mensual' && schedule.monthDays.length === 0) return { error: 'Elige al menos un día del mes.' }
  if (usesActivities(f) && schedule.activities.length === 0) return { error: 'Elige al menos una actividad.' }
  if (usesDates(f) && schedule.dates.length === 0) return { error: 'Agrega al menos una fecha.' }
  return {
    payload: {
      weekdays: schedule.weekdays,
      month_days: schedule.monthDays,
      activities: schedule.activities,
      dates: schedule.dates,
      send: { time: schedule.sendTime || '08:00' },
      ...limit,
    },
  }
}

// Preguntas tal como se envían. Con `conservar` (ya hay respuestas) no se validan ni se envían.
export function questionsPayload(questions: DraftQuestion[], conservar: boolean): { error?: string; payload: Array<Record<string, unknown>> } {
  const limpias = questions.filter((q) => q.label.trim())
  if (!conservar && limpias.length === 0) return { error: 'Agrega al menos una pregunta.', payload: [] }
  const sinOpciones = limpias.find((q) => choiceTypes.includes(q.type) && q.options.filter((o) => o.trim()).length === 0)
  if (!conservar && sinOpciones) return { error: `Agrega al menos una opción a la pregunta «${sinOpciones.label.trim()}».`, payload: [] }
  return {
    payload: limpias.map((q) => ({
      type: q.type,
      label: q.label.trim(),
      required: q.required,
      options: choiceTypes.includes(q.type) ? q.options.map((o) => o.trim()).filter(Boolean) : [],
      min: q.type === 'escala' || q.type === 'numero' ? Number(q.min) : null,
      max: q.type === 'escala' || q.type === 'numero' ? Number(q.max) : null,
    })),
  }
}
