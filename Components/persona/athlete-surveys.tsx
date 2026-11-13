'use client'

import { CheckCircle2, ClipboardList, Info } from 'lucide-react'
import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { PENDING_LOAD_EVENT } from '../../lib/pending-load'
import { Badge, Button, Card, CardHeader, EmptyState, Notice, Segment, inputClass, FieldLabel } from '../mi-equipo/ui'

export type SurveyQuestion = { id: string; type: string; label: string; help: string | null; required: boolean; options: string[]; min: number | null; max: number | null }
export type OpenSurvey = {
  occurrence_id: string
  survey_id: string
  team_id: string
  title: string
  description: string | null
  kind: 'fija' | 'no_fija'
  frequency: string | null
  closes_at: string
  questions: SurveyQuestion[]
}

// El cierre lleva hora: una encuesta puede quedar abierta solo unas horas.
function formatCloses(value: string) {
  return new Date(value).toLocaleString('es-PA', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
}

// Respuestas de una pregunta: número, texto, lista de opciones, sí/no o fecha.
type Answer = number | string | string[] | boolean | null

export function AthleteSurveys() {
  const [surveys, setSurveys] = useState<OpenSurvey[]>([])
  const [answers, setAnswers] = useState<Record<string, Record<string, Answer>>>({})
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  async function load() {
    if (!supabase) return
    const { data, error: loadError } = await supabase.rpc('my_open_load_surveys')
    if (loadError) return setError(loadError.message)
    setSurveys((data ?? []) as OpenSurvey[])
  }

  useEffect(() => {
    void load()
  }, [])

  function setAnswer(occurrence: string, question: string, value: Answer) {
    setAnswers((current) => ({ ...current, [occurrence]: { ...(current[occurrence] ?? {}), [question]: value } }))
  }

  function toggleOption(occurrence: string, question: string, option: string) {
    const current = (answers[occurrence]?.[question] as string[] | undefined) ?? []
    setAnswer(occurrence, question, current.includes(option) ? current.filter((o) => o !== option) : [...current, option])
  }

  async function submit(survey: OpenSurvey) {
    if (!supabase) return
    const mine = answers[survey.occurrence_id] ?? {}
    const payload = survey.questions.map((q) => ({ question_id: q.id, value: mine[q.id] ?? null }))
    const missing = survey.questions.find(
      (q) => q.required && (mine[q.id] === undefined || mine[q.id] === null || mine[q.id] === '' || (Array.isArray(mine[q.id]) && (mine[q.id] as string[]).length === 0))
    )
    if (missing) return setError(`Falta responder: ${missing.label}`)
    setBusy(survey.occurrence_id)
    setError('')
    const { error: submitError } = await supabase.rpc('submit_load_survey', { p_occurrence: survey.occurrence_id, p_answers: payload })
    setBusy('')
    if (submitError) return setError(submitError.message)
    setMessage('Encuesta enviada. ¡Gracias!')
    window.dispatchEvent(new Event(PENDING_LOAD_EVENT))
    await load()
  }

  function renderQuestion(survey: OpenSurvey, q: SurveyQuestion) {
    const value = answers[survey.occurrence_id]?.[q.id]
    const set = (v: Answer) => setAnswer(survey.occurrence_id, q.id, v)
    if (q.type === 'escala') {
      const min = q.min ?? 0
      const max = q.max ?? 10
      const values = Array.from({ length: max - min + 1 }, (_, i) => min + i)
      return (
        <div className="flex flex-wrap gap-2">
          {values.map((n) => (
            <Segment key={n} active={value === n} label={String(n)} onClick={() => set(n)} />
          ))}
        </div>
      )
    }
    if (q.type === 'opcion_unica') {
      return (
        <div className="flex flex-wrap gap-2">
          {q.options.map((o) => (
            <Segment key={o} active={value === o} label={o} onClick={() => set(o)} />
          ))}
        </div>
      )
    }
    if (q.type === 'casillas') {
      const selected = (value as string[] | undefined) ?? []
      return (
        <div className="flex flex-wrap gap-2">
          {q.options.map((o) => (
            <Segment key={o} active={selected.includes(o)} label={o} onClick={() => toggleOption(survey.occurrence_id, q.id, o)} />
          ))}
        </div>
      )
    }
    if (q.type === 'desplegable') {
      return (
        <select className={inputClass} value={(value as string) ?? ''} onChange={(e) => set(e.target.value)}>
          <option value="">Elige una opción</option>
          {q.options.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
      )
    }
    if (q.type === 'parrafo') return <textarea className={inputClass} rows={4} value={(value as string) ?? ''} onChange={(e) => set(e.target.value)} />
    if (q.type === 'si_no')
      return (
        <div className="flex gap-2">
          <Segment active={value === true} label="Sí" onClick={() => set(true)} />
          <Segment active={value === false} label="No" onClick={() => set(false)} />
        </div>
      )
    if (q.type === 'numero') {
      return (
        <input
          className={inputClass}
          type="number"
          min={q.min ?? undefined}
          max={q.max ?? undefined}
          value={(value as number | string | undefined) ?? ''}
          onChange={(e) => set(e.target.value === '' ? null : Number(e.target.value))}
        />
      )
    }
    if (q.type === 'fecha') return <input className={inputClass} type="date" value={(value as string) ?? ''} onChange={(e) => set(e.target.value)} />
    return <input className={inputClass} value={(value as string) ?? ''} onChange={(e) => set(e.target.value)} />
  }

  return (
    <div className="grid gap-4">
      {error && (
        <Notice tone="danger" icon={Info}>
          {error}
        </Notice>
      )}
      {message && (
        <Notice tone="success" icon={CheckCircle2}>
          {message}
        </Notice>
      )}
      {surveys.length === 0 ? (
        <Card>
          <EmptyState icon={ClipboardList} title="Sin encuestas abiertas" description="Cuando tu entrenador abra una encuesta de esfuerzo, aparecerá aquí." />
        </Card>
      ) : (
        surveys.map((survey) => (
          <Card key={survey.occurrence_id}>
            <CardHeader id={`encuesta-${survey.occurrence_id}`} title={survey.title} subtitle={`Cierra el ${formatCloses(survey.closes_at)}`} />
            {survey.description && <p className="mt-2 text-sm text-[var(--ax-text-secondary)]">{survey.description}</p>}
            <div className="mt-4 grid gap-5">
              {survey.questions.map((q) => (
                <div key={q.id} className="grid gap-2">
                  <div className="flex items-center gap-2">
                    <FieldLabel>{q.label}</FieldLabel>
                    {q.required && <Badge tone="warning">Obligatoria</Badge>}
                  </div>
                  {q.help && <p className="text-xs text-[var(--ax-muted)]">{q.help}</p>}
                  {renderQuestion(survey, q)}
                </div>
              ))}
            </div>
            <div className="mt-5 flex justify-end">
              <Button variant="primary" disabled={busy === survey.occurrence_id} onClick={() => void submit(survey)}>
                {busy === survey.occurrence_id ? 'Enviando…' : 'Enviar respuestas'}
              </Button>
            </div>
          </Card>
        ))
      )}
    </div>
  )
}
