'use client'

import { Info, Plus, Trash2, X } from 'lucide-react'
import { Button, FieldLabel, Notice, inputClass } from '../../mi-equipo/ui'
import { choiceTypes, questionTypes } from './constants'
import { TypePicker } from './type-picker'
import type { useCoachLoad } from './use-coach-load'

type Vista = ReturnType<typeof useCoachLoad>

// Preguntas de la encuesta. Si ya tiene respuestas, se muestran solo como lista.
export function QuestionEditor({ vm }: { vm: Vista }) {
  const { editing, questions, updateQuestion, updateOption, addOption, removeOption, addQuestion, removeQuestion } = vm

  if (editing?.locked) {
    return (
      <div className="grid gap-3">
        <FieldLabel>Preguntas</FieldLabel>
        <Notice tone="neutral" icon={Info}>
          Esta encuesta ya tiene respuestas, así que sus preguntas no se pueden cambiar: se perderían las respuestas enviadas. Lo demás sí se puede editar.
        </Notice>
        <ul className="grid gap-2">
          {questions.map((q, index) => (
            <li key={index} className="rounded-[12px] border border-[var(--ax-line)] p-3 text-sm text-[var(--ax-text-secondary)]">
              <span className="font-semibold text-[var(--ax-text)]">
                {index + 1}. {q.label}
              </span>
              <span className="ml-2 text-[var(--ax-muted)]">{questionTypes.find((t) => t.value === q.type)?.label ?? q.type}</span>
            </li>
          ))}
        </ul>
      </div>
    )
  }

  return (
    <div className="grid gap-3">
      <FieldLabel>Preguntas</FieldLabel>
      {questions.map((q, index) => (
        <div key={index} className="grid gap-3 rounded-[12px] border border-[var(--ax-line)] p-3">
          <div className="grid gap-3 sm:grid-cols-[1fr_220px]">
            <input className={inputClass} value={q.label} placeholder={`Pregunta ${index + 1}`} onChange={(e) => updateQuestion(index, { label: e.target.value })} />
            <TypePicker value={q.type} onChange={(type) => updateQuestion(index, { type })} />
          </div>
          {choiceTypes.includes(q.type) && (
            <div className="grid gap-2">
              {q.options.map((option, oi) => (
                <div key={oi} className="flex items-center gap-2">
                  {q.type === 'casillas' ? (
                    <span aria-hidden="true" className="h-4 w-4 shrink-0 rounded-[4px] border border-[var(--ax-line-strong)]" />
                  ) : (
                    <span aria-hidden="true" className="h-4 w-4 shrink-0 rounded-full border border-[var(--ax-line-strong)]" />
                  )}
                  <input className={inputClass} value={option} placeholder={`Opción ${oi + 1}`} aria-label={`Opción ${oi + 1}`} onChange={(e) => updateOption(index, oi, e.target.value)} />
                  <button
                    type="button"
                    aria-label={`Quitar opción ${oi + 1}`}
                    onClick={() => removeOption(index, oi)}
                    className="shrink-0 cursor-pointer rounded-[8px] p-1.5 text-[var(--ax-muted)] transition-colors hover:bg-[var(--ax-hover)] hover:text-[var(--ax-text)]"
                  >
                    <X size={16} aria-hidden="true" />
                  </button>
                </div>
              ))}
              <div>
                <Button variant="secondary" size="sm" onClick={() => addOption(index)}>
                  <Plus size={14} /> Agregar opción
                </Button>
              </div>
            </div>
          )}
          {(q.type === 'escala' || q.type === 'numero') && (
            <div className="flex items-center gap-2 text-sm text-[var(--ax-text)]">
              <span>Mínimo</span>
              <input className={`${inputClass} w-24`} type="number" value={q.min} onChange={(e) => updateQuestion(index, { min: e.target.value })} />
              <span>Máximo</span>
              <input className={`${inputClass} w-24`} type="number" value={q.max} onChange={(e) => updateQuestion(index, { max: e.target.value })} />
            </div>
          )}
          <div className="flex items-center justify-between gap-2">
            <label className="flex items-center gap-2 text-sm text-[var(--ax-text)]">
              <input type="checkbox" checked={q.required} onChange={(e) => updateQuestion(index, { required: e.target.checked })} />
              Obligatoria
            </label>
            <button type="button" aria-label="Quitar pregunta" onClick={() => removeQuestion(index)} className="cursor-pointer text-[var(--ax-muted)] hover:text-[var(--ax-text)]">
              <Trash2 size={16} />
            </button>
          </div>
        </div>
      ))}
      <div>
        <Button variant="secondary" onClick={addQuestion}>
          <Plus size={14} /> Agregar pregunta
        </Button>
      </div>
    </div>
  )
}
