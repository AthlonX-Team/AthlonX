'use client'

import { BarChart3, Download, Info } from 'lucide-react'
import { useEffect, useState } from 'react'
import { supabase } from '../../../lib/supabase'
import { Badge, Button, Card, CardHeader, EmptyState, Notice, Segment } from '../../mi-equipo/ui'
import { downloadSurveyCsv } from './export-csv'
import { QuestionSummary } from './question-summary'
import { Results } from './types'
import { answerText, formatDateTime, formatDay } from './utils'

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

  if (error)
    return (
      <Card>
        <Notice tone="danger" icon={Info}>
          {error}
        </Notice>
      </Card>
    )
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
        actions={
          <Button variant="secondary" icon={Download} disabled={shown.length === 0} onClick={() => downloadSurveyCsv(results, shown)}>
            Exportar CSV
          </Button>
        }
      />

      {survey.anonymous && (
        <div className="mt-4">
          <Notice tone="neutral" icon={Info}>
            Encuesta anónima: se ven las respuestas, pero no quién las envió.
          </Notice>
        </div>
      )}

      {occurrences.length > 1 && (
        <div className="mt-4">
          <p className="mb-2 text-xs uppercase tracking-[0.12em] text-[var(--ax-muted)]">Periodo</p>
          <div className="flex flex-wrap gap-2">
            <Segment
              active={occurrenceId === 'todos'}
              label="Todos"
              onClick={() => {
                setOccurrenceId('todos')
                setPerson(0)
              }}
            />
            {occurrences.map((o) => (
              <Segment
                key={o.id}
                active={occurrenceId === o.id}
                label={formatDay(o.opens_at)}
                count={o.responded}
                onClick={() => {
                  setOccurrenceId(o.id)
                  setPerson(0)
                }}
              />
            ))}
          </div>
        </div>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        <Segment active={view === 'equipo'} label="Equipo" onClick={() => setView('equipo')} />
        <Segment active={view === 'individual'} label="Individual" onClick={() => setView('individual')} />
      </div>

      {shown.length === 0 ? (
        <div className="mt-4">
          <EmptyState icon={BarChart3} title="Sin respuestas todavía" description="Aquí aparecen las respuestas cuando los atletas contesten." />
        </div>
      ) : view === 'equipo' ? (
        <div className="mt-5 grid gap-5">
          {questions.map((q) => (
            <div key={q.id} className="rounded-[14px] border border-[var(--ax-line)] p-4">
              <p className="text-sm font-semibold text-[var(--ax-text)]">{q.label}</p>
              <div className="mt-3">
                <QuestionSummary question={q} responses={shown} anonymous={survey.anonymous} />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-5 grid gap-4">
          <div className="flex flex-wrap gap-2">
            {shown.map((r, i) => (
              <Segment key={r.id} active={current?.id === r.id} label={survey.anonymous ? `Respuesta ${i + 1}` : (r.name ?? 'Atleta')} onClick={() => setPerson(i)} />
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
