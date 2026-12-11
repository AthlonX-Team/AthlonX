'use client'

import { Question, Results, SurveyResponse } from './types'
import { formatDateTime } from './utils'

// Celda CSV: se entrecomilla si trae comas, comillas o saltos de línea; las comillas se duplican.
function cell(value: string) {
  return /[",\n\r]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value
}

// Valor de una respuesta para el archivo: las casillas van separadas por «; » para que Excel no las parta.
function valueOf(answer: unknown) {
  if (Array.isArray(answer)) return answer.length ? answer.map(String).join('; ') : ''
  if (answer === null || answer === undefined) return ''
  if (typeof answer === 'boolean') return answer ? 'Sí' : 'No'
  return String(answer)
}

// Exporta las respuestas (una fila por persona y envío) en CSV con BOM para que Excel abra los acentos bien.
// Pensado para entregar a una IA: columnas fijas, una pregunta por columna y el periodo de cada respuesta.
export function buildSurveyCsv(results: Results, responses: SurveyResponse[]) {
  const { survey, questions, occurrences } = results
  const periodOf = new Map(occurrences.map((o) => [o.id, o.period_key]))
  const header = ['Encuesta', 'Periodo', 'Enviada', survey.anonymous ? 'Respuesta' : 'Atleta', ...questions.map((q: Question) => q.label)]
  const rows = responses.map((r) => [
    survey.title,
    periodOf.get(r.occurrence_id) ?? '',
    formatDateTime(r.submitted_at),
    survey.anonymous ? '' : (r.name ?? 'Atleta'),
    ...questions.map((q) => valueOf(r.answers[q.id])),
  ])
  return '\uFEFF' + [header, ...rows].map((row) => row.map((c) => cell(String(c))).join(',')).join('\r\n')
}

// Descarga el CSV en el navegador sin pasar por el servidor.
export function downloadSurveyCsv(results: Results, responses: SurveyResponse[]) {
  const blob = new Blob([buildSurveyCsv(results, responses)], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  const slug = results.survey.title.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'encuesta'
  link.href = url
  link.download = `${slug}-respuestas.csv`
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}
