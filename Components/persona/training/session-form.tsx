'use client'

import { Plus, Trash2 } from 'lucide-react'
import { Button, Card, CardHeader, FieldLabel, Segment, inputClass } from '../../mi-equipo/ui'
import { EventoPicker } from './evento-picker'
import type { useTrainingPanel } from './use-training-panel'

type Vista = ReturnType<typeof useTrainingPanel>

// Formulario del entrenador: crear o editar una sesión (documento o ejercicios a mano) y guardarla como plantilla.
export function SessionForm({ vm }: { vm: Vista }) {
  const { form, setForm, editando, limpiar, modo, setModo, modoEvento, archivo, setArchivo, planPlantilla, templates, usarPlantilla, guardando, saveSession, saveTemplate, divisions } = vm

  return (
    <Card labelledBy="nueva-sesion">
      <CardHeader
        id="nueva-sesion"
        title={editando ? 'Editar sesión' : 'Nueva sesión'}
        subtitle="La sesión es tu plan de entrenamiento. Puedes subir un documento o escribirlo aquí."
        actions={
          editando ? (
            <Button variant="secondary" onClick={limpiar}>
              Cancelar edición
            </Button>
          ) : undefined
        }
      />
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <label className="block">
          <FieldLabel>Título</FieldLabel>
          <input className={inputClass} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Fuerza tren inferior" />
        </label>
        <EventoPicker vm={vm} />
        {!form.evento && modoEvento === 'buscar' && (
          <label className="block">
            <FieldLabel>Fecha y hora</FieldLabel>
            <input type="datetime-local" className={inputClass} value={form.starts} onChange={(e) => setForm({ ...form, starts: e.target.value })} />
          </label>
        )}
        <label className="block">
          <FieldLabel>Asignar a</FieldLabel>
          <select className={inputClass} value={form.division} onChange={(e) => setForm({ ...form, division: e.target.value })}>
            <option value="">Todo el equipo</option>
            {divisions.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      {form.evento && <p className="mt-3 text-xs text-[var(--ax-muted)]">La fecha la toma del evento del calendario.</p>}

      <div className="mt-5">
        <FieldLabel>¿Cómo quieres hacer el plan?</FieldLabel>
        <div className="mt-1.5 flex flex-wrap gap-2">
          <Segment active={modo === 'documento'} label="Subir documento" onClick={() => setModo('documento')} />
          <Segment active={modo === 'manual'} label="Escribirlo aquí" onClick={() => setModo('manual')} />
        </div>
      </div>

      {modo === 'documento' && (
        <div className="mt-4 grid gap-2">
          <input className={inputClass} type="file" accept="application/pdf,image/jpeg,image/png" onChange={(e) => setArchivo(e.target.files?.[0] ?? null)} />
          {planPlantilla && !archivo && (
            <p className="text-xs text-[var(--ax-accent-text)]">Se usará el documento de la plantilla: {planPlantilla.nombre ?? 'documento'}. Elige un archivo solo si quieres reemplazarlo.</p>
          )}
          <p className="text-xs text-[var(--ax-muted)]">PDF o imagen, hasta 5 MB. El equipo lo abre desde aquí mismo.</p>
        </div>
      )}

      {modo === 'manual' && (
        <div className="mt-4 space-y-2">
          <FieldLabel>Ejercicios</FieldLabel>
          {form.exercises.map((ex, index) => (
            <div key={index} className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
              <input
                className={inputClass}
                placeholder="Ejercicio"
                value={ex.name}
                onChange={(e) => setForm({ ...form, exercises: form.exercises.map((x, i) => (i === index ? { ...x, name: e.target.value } : x)) })}
              />
              <input
                className={inputClass}
                placeholder="Series y descanso"
                value={ex.detail}
                onChange={(e) => setForm({ ...form, exercises: form.exercises.map((x, i) => (i === index ? { ...x, detail: e.target.value } : x)) })}
              />
              <Button variant="ghost" icon={Trash2} aria-label="Quitar ejercicio" onClick={() => setForm({ ...form, exercises: form.exercises.filter((_, i) => i !== index) })} />
            </div>
          ))}
          <Button variant="secondary" icon={Plus} onClick={() => setForm({ ...form, exercises: [...form.exercises, { name: '', detail: '' }] })}>
            Agregar ejercicio
          </Button>
        </div>
      )}

      {modo !== 'elegir' && templates.length > 0 && (
        <div className="mt-4">
          <FieldLabel>Usar una plantilla</FieldLabel>
          <div className="mt-1.5 flex flex-wrap gap-2">
            {templates.map((t) => (
              <Button key={t.id} variant="secondary" onClick={() => usarPlantilla(t)}>
                {t.plan_path ? '📄 ' : ''}
                {t.name}
              </Button>
            ))}
          </div>
        </div>
      )}

      {modo !== 'elegir' && (
        <div className="mt-5 flex flex-wrap gap-2.5">
          <Button variant="primary" disabled={guardando} onClick={() => void saveSession()}>
            {guardando ? 'Guardando…' : editando ? 'Guardar cambios' : 'Asignar sesión'}
          </Button>
          <Button variant="secondary" disabled={guardando} onClick={() => void saveTemplate()}>
            Guardar como plantilla
          </Button>
        </div>
      )}
    </Card>
  )
}
