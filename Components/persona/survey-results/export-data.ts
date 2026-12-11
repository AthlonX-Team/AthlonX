'use client'

import { choiceTypes, formatDateTime, numericTypes, round1 } from './utils'
import { Question, Results, SurveyResponse } from './types'

// Datos del reporte, compartidos por Excel y PDF: un resumen por pregunta y las filas de respuestas.
export type QuestionSummary = { label: string; kind: string; answered: number; lines: { label: string; value: string }[] }
export type ExportData = {
  title: string
  team: string
  period: string
  responded: number
  athletes: number
  anonymous: boolean
  generatedAt: string
  summary: QuestionSummary[]
  columns: string[]
  rows: string[][]
}

const kindLabels: Record<string, string> = {
  escala: 'Escala',
  numero: 'Número',
  si_no: 'Sí / No',
  casillas: 'Casillas',
  opcion_unica: 'Opción única',
  desplegable: 'Desplegable',
  texto_corto: 'Texto corto',
  parrafo: 'Párrafo',
  fecha: 'Fecha',
}

// Valor de una respuesta como texto: las casillas van separadas por «; ».
export function answerValue(answer: unknown) {
  if (Array.isArray(answer)) return answer.length ? answer.map(String).join('; ') : ''
  if (answer === null || answer === undefined) return ''
  if (typeof answer === 'boolean') return answer ? 'Sí' : 'No'
  return String(answer)
}

function isGiven(value: unknown) {
  return value !== null && value !== undefined && value !== ''
}

function summarize(question: Question, responses: SurveyResponse[]): QuestionSummary {
  const values = responses.map((r) => r.answers[question.id]).filter(isGiven)
  const answered = values.length
  const kind = kindLabels[question.type] ?? question.type
  const base = { label: question.label, kind, answered }

  if (answered === 0) return { ...base, lines: [{ label: 'Estado', value: 'Nadie respondió esta pregunta' }] }

  if (numericTypes.includes(question.type)) {
    const numbers = values.map(Number).filter((n) => !Number.isNaN(n))
    if (numbers.length === 0) return { ...base, lines: [{ label: 'Estado', value: 'Sin valores numéricos' }] }
    const average = round1(numbers.reduce((sum, n) => sum + n, 0) / numbers.length)
    return {
      ...base,
      lines: [
        { label: 'Media del equipo', value: String(average) },
        { label: 'Más bajo', value: String(Math.min(...numbers)) },
        { label: 'Más alto', value: String(Math.max(...numbers)) },
      ],
    }
  }

  if (question.type === 'si_no' || question.type === 'casillas' || choiceTypes.includes(question.type)) {
    const picked = question.type === 'casillas' ? values.flatMap((v) => (Array.isArray(v) ? v.map(String) : [String(v)])) : values.map((v) => (typeof v === 'boolean' ? (v ? 'Sí' : 'No') : String(v)))
    const options = question.type === 'si_no' ? ['Sí', 'No'] : question.options.length ? question.options : Array.from(new Set(picked))
    const extras = Array.from(new Set(picked.filter((p) => !options.includes(p))))
    const lines = [...options, ...extras].map((o) => {
      const count = picked.filter((p) => p === o).length
      const pct = answered > 0 ? Math.round((count / answered) * 100) : 0
      return { label: o, value: `${count} (${pct}%)` }
    })
    return { ...base, lines }
  }

  return { ...base, lines: [{ label: 'Respuestas', value: String(answered) }] }
}

// Arma el reporte con el mismo filtro que ve la persona (periodo seleccionado).
export function buildExportData(results: Results, responses: SurveyResponse[], team: string, period: string): ExportData {
  const { survey, questions, athletes } = results
  const periodOf = new Map(results.occurrences.map((o) => [o.id, o.period_key]))
  const generatedAt = new Date().toLocaleString('es-PA', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' })
  return {
    title: survey.title,
    team,
    period,
    responded: responses.length,
    athletes,
    anonymous: survey.anonymous,
    generatedAt,
    summary: questions.map((q) => summarize(q, responses)),
    columns: ['Periodo', 'Enviada', survey.anonymous ? 'Respuesta' : 'Atleta', ...questions.map((q) => q.label)],
    rows: responses.map((r, i) => [
      periodOf.get(r.occurrence_id) ?? '',
      formatDateTime(r.submitted_at),
      survey.anonymous ? `Respuesta ${i + 1}` : (r.name ?? 'Atleta'),
      ...questions.map((q) => answerValue(r.answers[q.id])),
    ]),
  }
}

export function exportFileName(title: string, ext: string) {
  const slug = title.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'encuesta'
  return `${slug}-reporte.${ext}`
}

// Descarga cualquier Blob desde el navegador.
export function saveBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = name
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}
