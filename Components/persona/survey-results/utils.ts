'use client'

export const numericTypes = ['escala', 'numero']
export const choiceTypes = ['opcion_unica', 'desplegable']
export const textTypes = ['texto_corto', 'parrafo', 'fecha']
export function formatDateTime(value: string) {
  return new Date(value).toLocaleString('es-PA', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
}
export function formatDay(value: string) {
  return new Date(value).toLocaleDateString('es-PA', { day: 'numeric', month: 'short' })
}
export function round1(value: number) {
  return Math.round(value * 10) / 10
}

// Barra de reparto, como el resumen de un formulario: etiqueta, barra y conteo.
export function answerText(value: unknown) {
  if (value === null || value === undefined || value === '') return 'Sin responder'
  if (typeof value === 'boolean') return value ? 'Sí' : 'No'
  if (Array.isArray(value)) return value.length ? value.join(', ') : 'Sin responder'
  return String(value)
}

// Lo que respondió cada persona en una pregunta. Es lo que convierte la vista del
// equipo en algo más que un promedio: se ve el número y también quién lo puso.
