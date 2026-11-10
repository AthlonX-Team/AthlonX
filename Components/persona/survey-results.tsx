'use client'

import { BarChart3, Info } from 'lucide-react'
import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { Badge, Card, CardHeader, EmptyState, Notice, Segment } from '../mi-equipo/ui'

type Question = { id: string; position: number; type: string; label: string; options: string[]; min: number | null; max: number | null }
type Occurrence = { id: string; period_key: string; opens_at: string; closes_at: string; responded: number }
type SurveyResponse = { id: string; occurrence_id: string; submitted_at: string; athlete_id: string | null; name: string | null; answers: Record<string, unknown> }
type Results = {
  survey: { id: string; title: string; kind: 'fija' | 'no_fija'; frequency: string | null; anonymous: boolean }
  questions: Question[]
  occurrences: Occurrence[]
  athletes: number
  responses: SurveyResponse[]
}

const numericTypes = ['escala', 'numero']
const choiceTypes = ['opcion_unica', 'desplegable']
const textTypes = ['texto_corto', 'parrafo', 'fecha']

function formatDateTime(value: string) {
  return new Date(value).toLocaleString('es-PA', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
}

function formatDay(value: string) {
  return new Date(value).toLocaleDateString('es-PA', { day: 'numeric', month: 'short' })
}

function round1(value: number) {
  return Math.round(value * 10) / 10
}

// Barra de reparto, como el resumen de un formulario: etiqueta, barra y conteo.
function Bar({ label, count, total }: { label: string; count: number; total: number }) {
  const percent = total > 0 ? (count / total) * 100 : 0
  return (
    <div className="grid grid-cols-[minmax(64px,auto)_1fr_auto] items-center gap-3">
      <span className="truncate text-sm text-[var(--ax-text-secondary)]">{label}</span>
      <span className="h-2.5 overflow-hidden rounded-full bg-[var(--ax-surface-sunken)]">
        <span className="block h-full rounded-full bg-[var(--ax-accent)] transition-[width] duration-300 ease-out motion-reduce:transition-none" style={{ width: `${percent}%` }} />
      </span>
      <span className="text-sm tabular-nums text-[var(--ax-muted)]">{count > 0 ? `${count} · ${Math.round(percent)}%` : '0'}</span>
    </div>
  )
}

// Cómo se lee una respuesta suelta, según el tipo de pregunta.
function answerText(value: unknown) {
  if (value === null || value === undefined || value === '') return 'Sin responder'
  if (typeof value === 'boolean') return value ? 'Sí' : 'No'
  if (Array.isArray(value)) return value.length ? value.join(', ') : 'Sin responder'
  return String(value)
}

// Lo que respondió cada persona en una pregunta. Es lo que convierte la vista del
// equipo en algo más que un promedio: se ve el número y también quién lo puso.
function WhoAnswered({ question, responses, anonymous }: { question: Question; responses: SurveyResponse[]; anonymous: boolean }) {
  const given = responses.filter((r) => {
    const v = r.answers[question.id]
    return v !== null && v !== undefined && v !== ''
  })
  if (given.length === 0) return null
  return (
    <div>
      <p className="mb-2 text-xs uppercase tracking-[0.12em] text-[var(--ax-muted)]">{anonymous ? 'Respuestas' : 'Quién respondió qué'}</p>
      <ul className="grid gap-1.5">
        {given.map((r, i) => (
          <li key={r.id} className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface-sunken)] px-3 py-2">
            <span className="text-sm text-[var(--ax-muted)]">{anonymous ? `Respuesta ${i + 1}` : (r.name ?? 'Atleta')}</span>
            <span className="text-sm font-semibold text-[var(--ax-text)]">{answerText(r.answers[question.id])}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

// Una pregunta vista por el equipo: media y reparto para números, conteos para
// opciones, y siempre el detalle de quién respondió qué.
function QuestionSummary({ question, responses, anonymous }: { question: Question; responses: SurveyResponse[]; anonymous: boolean }) {
  const values = responses.map((r) => r.answers[question.id]).filter((v) => v !== null && v !== undefined && v !== '')
  const answered = values.length

  if (answered === 0) {
    return <p className="text-sm text-[var(--ax-muted)]">Nadie respondió esta pregunta.</p>
  }

  if (numericTypes.includes(question.type)) {
    const numbers = values.map(Number).filter((n) => !Number.isNaN(n))
    if (numbers.length === 0) return <p className="text-sm text-[var(--ax-muted)]">Sin valores numéricos.</p>
    const average = round1(numbers.reduce((sum, n) => sum + n, 0) / numbers.length)
    const min = question.min ?? Math.min(...numbers)
    const max = question.max ?? Math.max(...numbers)
    // El reparto solo tiene sentido en rangos cortos; si no, basta con la media.
    const buckets = max - min >= 0 && max - min <= 20 ? Array.from({ length: max - min + 1 }, (_, i) => min + i) : []
    return (
      <div className="grid gap-5">
        <div className="flex flex-wrap items-end gap-x-6 gap-y-2">
          <div>
            <p className="text-xs uppercase tracking-[0.12em] text-[var(--ax-muted)]">Media del equipo</p>
            <p className="font-display text-4xl font-black text-[var(--ax-text)]">{average}</p>
          </div>
          <p className="text-sm text-[var(--ax-muted)]">
            Más bajo {Math.min(...numbers)} · Más alto {Math.max(...numbers)} · {numbers.length} respuesta{numbers.length === 1 ? '' : 's'}
          </p>
        </div>
        {buckets.length > 0 && (
          <div>
            <p className="mb-2 text-xs uppercase tracking-[0.12em] text-[var(--ax-muted)]">Cuántos eligieron cada valor</p>
            <div className="grid gap-2">
              {buckets.map((b) => <Bar key={b} label={String(b)} count={numbers.filter((n) => n === b).length} total={numbers.length} />)}
            </div>
          </div>
        )}
        <WhoAnswered question={question} responses={responses} anonymous={anonymous} />
      </div>
    )
  }

  if (question.type === 'si_no') {
    const yes = values.filter((v) => v === true).length
    const no = values.filter((v) => v === false).length
    return (
      <div className="grid gap-5">
        <div className="grid gap-2">
          <Bar label="Sí" count={yes} total={answered} />
          <Bar label="No" count={no} total={answered} />
        </div>
        <WhoAnswered question={question} responses={responses} anonymous={anonymous} />
      </div>
    )
  }

  if (question.type === 'casillas') {
    const selected = values.flatMap((v) => (Array.isArray(v) ? v.map(String) : [String(v)]))
    const options = question.options.length ? question.options : Array.from(new Set(selected))
    return (
      <div className="grid gap-5">
        <div className="grid gap-2">
          {options.map((o) => <Bar key={o} label={o} count={selected.filter((s) => s === o).length} total={answered} />)}
          <p className="text-xs text-[var(--ax-muted)]">Porcentaje sobre {answered} persona{answered === 1 ? '' : 's'} que respondieron.</p>
        </div>
        <WhoAnswered question={question} responses={responses} anonymous={anonymous} />
      </div>
    )
  }

  if (choiceTypes.includes(question.type)) {
    const picked = values.map(String)
    const options = question.options.length ? question.options : Array.from(new Set(picked))
    const extras = Array.from(new Set(picked.filter((p) => !options.includes(p))))
    return (
      <div className="grid gap-5">
        <div className="grid gap-2">
          {[...options, ...extras].map((o) => <Bar key={o} label={o} count={picked.filter((p) => p === o).length} total={answered} />)}
        </div>
        <WhoAnswered question={question} responses={responses} anonymous={anonymous} />
      </div>
    )
  }

  if (textTypes.includes(question.type)) {
    return <WhoAnswered question={question} responses={responses} anonymous={anonymous} />
  }

  return <p className="text-sm text-[var(--ax-muted)]">{answered} respuesta{answered === 1 ? '' : 's'}.</p>
}

// Respuestas de una encuesta: resumen del equipo o respuesta por persona.
export function SurveyResults({ surveyId }: { surveyId: string }) {
  const [results, setResults] = useState<Results | null>(null)
  const [occurrenceId, setOccurrenceId] = useState<string>('todos')
  const [view, setView] = useState<'equipo' | 'individual'>('equipo')
  const [person, setPerson] = useState(0)
  const [error, setError] = useState('')

  useEffect(() => {
    void (async () => {
      if (!supabase) return
      setResults(null)
      setOccurrenceId('todos')
      setView('equipo')
      setPerson(0)
      const { data, error: loadError } = await supabase.rpc('load_survey_results', { p_survey: surveyId })
      if (loadError) return setError(loadError.message)
      setError('')
      setResults(data as Results)
    })()
  }, [surveyId])

  if (error) return <Card><Notice tone="danger" icon={Info}>{error}</Notice></Card>
  if (!results) return null

  const { survey, questions, occurrences, athletes } = results
  const shown = occurrenceId === 'todos' ? results.responses : results.responses.filter((r) => r.occurrence_id === occurrenceId)
  const current = shown[Math.min(person, Math.max(shown.length - 1, 0))]
  // «De cuántos» solo tiene sentido dentro de un periodo: entre varios se suman convocatorias distintas.
  const expected = occurrenceId === 'todos' ? null : athletes

  return (
    <Card>
      <CardHeader
        id="resultados"
        title={survey.title}
        subtitle={`${shown.length} respuesta${shown.length === 1 ? '' : 's'}${expected ? ` de ${expected} atleta${expected === 1 ? '' : 's'}` : ''}`}
      />

      {survey.anonymous && (
        <div className="mt-4"><Notice tone="neutral" icon={Info}>Encuesta anónima: se ven las respuestas, pero no quién las envió.</Notice></div>
      )}

      {occurrences.length > 1 && (
        <div className="mt-4">
          <p className="mb-2 text-xs uppercase tracking-[0.12em] text-[var(--ax-muted)]">Periodo</p>
          <div className="flex flex-wrap gap-2">
            <Segment active={occurrenceId === 'todos'} label="Todos" onClick={() => { setOccurrenceId('todos'); setPerson(0) }} />
            {occurrences.map((o) => (
              <Segment key={o.id} active={occurrenceId === o.id} label={formatDay(o.opens_at)} count={o.responded} onClick={() => { setOccurrenceId(o.id); setPerson(0) }} />
            ))}
          </div>
        </div>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        <Segment active={view === 'equipo'} label="Equipo" onClick={() => setView('equipo')} />
        <Segment active={view === 'individual'} label="Individual" onClick={() => setView('individual')} />
      </div>

      {shown.length === 0 ? (
        <div className="mt-4"><EmptyState icon={BarChart3} title="Sin respuestas todavía" description="Aquí aparecen las respuestas cuando los atletas contesten." /></div>
      ) : view === 'equipo' ? (
        <div className="mt-5 grid gap-5">
          {questions.map((q) => (
            <div key={q.id} className="rounded-[14px] border border-[var(--ax-line)] p-4">
              <p className="text-sm font-semibold text-[var(--ax-text)]">{q.label}</p>
              <div className="mt-3"><QuestionSummary question={q} responses={shown} anonymous={survey.anonymous} /></div>
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-5 grid gap-4">
          <div className="flex flex-wrap gap-2">
            {shown.map((r, i) => (
              <Segment
                key={r.id}
                active={current?.id === r.id}
                label={survey.anonymous ? `Respuesta ${i + 1}` : (r.name ?? 'Atleta')}
                onClick={() => setPerson(i)}
              />
            ))}
          </div>
          {current && (
            <div className="grid gap-3 rounded-[14px] border border-[var(--ax-line)] p-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-semibold text-[var(--ax-text)]">{survey.anonymous ? 'Respuesta anónima' : (current.name ?? 'Atleta')}</span>
                <Badge tone="neutral">{formatDateTime(current.submitted_at)}</Badge>
              </div>
              {questions.map((q) => (
                <div key={q.id}>
                  <p className="text-xs uppercase tracking-[0.12em] text-[var(--ax-muted)]">{q.label}</p>
                  <p className="mt-1 text-sm text-[var(--ax-text-secondary)]">{answerText(current.answers[q.id])}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </Card>
  )
}
