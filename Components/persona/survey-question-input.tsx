'use client'

import { Segment, inputClass, textareaClass } from '../mi-equipo/ui'
import type { Answer, SurveyQuestion } from './athlete-surveys'

// Campo de respuesta de una pregunta de encuesta, según su tipo.
export function SurveyQuestionInput({ q, value, onSet, onToggle }: { q: SurveyQuestion; value: Answer | undefined; onSet: (v: Answer) => void; onToggle: (option: string) => void }) {
  if (q.type === 'escala') {
    const min = q.min ?? 0
    const max = q.max ?? 10
    const values = Array.from({ length: max - min + 1 }, (_, i) => min + i)
    return (
      <div className="flex flex-wrap gap-2">
        {values.map((n) => (
          <Segment key={n} active={value === n} label={String(n)} onClick={() => onSet(n)} />
        ))}
      </div>
    )
  }
  if (q.type === 'opcion_unica') {
    return (
      <div className="flex flex-wrap gap-2">
        {q.options.map((o) => (
          <Segment key={o} active={value === o} label={o} onClick={() => onSet(o)} />
        ))}
      </div>
    )
  }
  if (q.type === 'casillas') {
    const selected = (value as string[] | undefined) ?? []
    return (
      <div className="flex flex-wrap gap-2">
        {q.options.map((o) => (
          <Segment key={o} active={selected.includes(o)} label={o} onClick={() => onToggle(o)} />
        ))}
      </div>
    )
  }
  if (q.type === 'desplegable') {
    return (
      <select className={inputClass} value={(value as string) ?? ''} onChange={(e) => onSet(e.target.value)}>
        <option value="">Elige una opción</option>
        {q.options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    )
  }
  if (q.type === 'parrafo') return <textarea className={textareaClass} rows={4} value={(value as string) ?? ''} onChange={(e) => onSet(e.target.value)} />
  if (q.type === 'si_no')
    return (
      <div className="flex gap-2">
        <Segment active={value === true} label="Sí" onClick={() => onSet(true)} />
        <Segment active={value === false} label="No" onClick={() => onSet(false)} />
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
        onChange={(e) => onSet(e.target.value === '' ? null : Number(e.target.value))}
      />
    )
  }
  if (q.type === 'fecha') return <input className={inputClass} type="date" value={(value as string) ?? ''} onChange={(e) => onSet(e.target.value)} />
  return <input className={inputClass} value={(value as string) ?? ''} onChange={(e) => onSet(e.target.value)} />
}
