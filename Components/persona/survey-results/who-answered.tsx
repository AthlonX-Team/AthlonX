'use client'

import { Question, SurveyResponse } from './types';
import { answerText } from './utils';

export function WhoAnswered({ question, responses, anonymous }: { question: Question; responses: SurveyResponse[]; anonymous: boolean }) {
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
