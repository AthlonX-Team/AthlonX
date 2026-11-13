'use client'

import { Bar } from './bar'
import { Question, SurveyResponse } from './types'
import { choiceTypes, numericTypes, round1, textTypes } from './utils'
import { WhoAnswered } from './who-answered'

export function QuestionSummary({ question, responses, anonymous }: { question: Question; responses: SurveyResponse[]; anonymous: boolean }) {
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
              {buckets.map((b) => (
                <Bar key={b} label={String(b)} count={numbers.filter((n) => n === b).length} total={numbers.length} />
              ))}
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
          {options.map((o) => (
            <Bar key={o} label={o} count={selected.filter((s) => s === o).length} total={answered} />
          ))}
          <p className="text-xs text-[var(--ax-muted)]">
            Porcentaje sobre {answered} persona{answered === 1 ? '' : 's'} que respondieron.
          </p>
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
          {[...options, ...extras].map((o) => (
            <Bar key={o} label={o} count={picked.filter((p) => p === o).length} total={answered} />
          ))}
        </div>
        <WhoAnswered question={question} responses={responses} anonymous={anonymous} />
      </div>
    )
  }

  if (textTypes.includes(question.type)) {
    return <WhoAnswered question={question} responses={responses} anonymous={anonymous} />
  }

  return (
    <p className="text-sm text-[var(--ax-muted)]">
      {answered} respuesta{answered === 1 ? '' : 's'}.
    </p>
  )
}

// Respuestas de una encuesta: resumen del equipo o respuesta por persona.
