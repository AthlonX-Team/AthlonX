'use client'

import { Button, FieldLabel, Segment, inputClass, textareaClass } from '../../mi-equipo/ui'
import { DuracionFields, EnvioFields, FrecuenciaFields } from './schedule-fields'
import { QuestionEditor } from './question-editor'
import type { useCoachLoad } from './use-coach-load'

type Vista = ReturnType<typeof useCoachLoad>

// Panel para crear o editar una encuesta. Las partes de programación y preguntas viven en sus propios componentes.
export function SurveyBuilder({ vm }: { vm: Vista }) {
  const { form, setForm, editing, program, save, closeBuilder } = vm

  return (
    <div className="mt-4 grid gap-4">
      <label className="block">
        <FieldLabel>Título *</FieldLabel>
        <input className={inputClass} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Ej. Esfuerzo de octubre" />
      </label>
      <label className="block">
        <FieldLabel>Descripción (opcional)</FieldLabel>
        <textarea className={textareaClass} rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
      </label>
      {editing ? (
        <p className="text-sm text-[var(--ax-text-secondary)]">
          Tipo: <span className="font-semibold text-[var(--ax-text)]">{form.kind === 'fija' ? 'Fija' : 'No fija'}</span>. Se elige al crear y no cambia.
        </p>
      ) : (
        <div>
          <FieldLabel>Tipo (se elige al crear)</FieldLabel>
          <div className="mt-1.5 flex flex-wrap gap-2">
            <Segment active={form.kind === 'fija'} label="Fija (se envía sola)" onClick={() => setForm({ ...form, kind: 'fija' })} />
            <Segment active={form.kind === 'no_fija'} label="No fija (la creo cada vez)" onClick={() => setForm({ ...form, kind: 'no_fija' })} />
          </div>
        </div>
      )}
      <FrecuenciaFields vm={vm} />
      <EnvioFields vm={vm} />
      <DuracionFields vm={vm} />
      <label className="flex items-center gap-2 text-sm text-[var(--ax-text)]">
        <input type="checkbox" checked={form.anonymous} onChange={(e) => setForm({ ...form, anonymous: e.target.checked })} />
        Respuestas anónimas (no se muestra quién respondió)
      </label>

      <QuestionEditor vm={vm} />

      <div className="flex justify-end gap-2">
        {editing && (
          <Button variant="secondary" onClick={closeBuilder}>
            Cancelar
          </Button>
        )}
        <Button variant="primary" onClick={() => void save()}>
          {editing ? 'Guardar cambios' : form.kind === 'no_fija' ? (program.later ? 'Programar' : 'Publicar') : 'Crear encuesta'}
        </Button>
      </div>
    </div>
  )
}
