'use client'

import { Plus, Trash2 } from 'lucide-react'
import { Button, FieldLabel, Segment, inputClass } from '../../mi-equipo/ui'
import { activityOptions, durationOptions, frequencyChoices, monthDayOptions, usesActivities, usesDates, usesDays, weekdayOptions } from './constants'
import { formatDay, toggle } from './helpers'
import type { useCoachLoad } from './use-coach-load'

type Vista = ReturnType<typeof useCoachLoad>

// Encuesta fija: frecuencia, días, actividades, fechas y hora de envío.
export function FrecuenciaFields({ vm }: { vm: Vista }) {
  const { form, setForm, schedule, setSchedule, dateDraft, setDateDraft, addDate } = vm
  if (form.kind !== 'fija') return null
  return (
    <div className="grid gap-4 rounded-[14px] border border-[var(--ax-line)] p-4">
      <div>
        <FieldLabel>Frecuencia</FieldLabel>
        <div className="mt-1.5 flex flex-wrap gap-2">
          {frequencyChoices.map(([key, label]) => (
            <Segment key={key} active={form.frequency === key} label={label} onClick={() => setForm({ ...form, frequency: key })} />
          ))}
        </div>
      </div>

      {form.frequency === 'semanal' && (
        <div>
          <FieldLabel>Días de la semana</FieldLabel>
          <div className="mt-1.5 flex flex-wrap gap-2">
            {weekdayOptions.map((d) => (
              <Segment key={d.value} active={schedule.weekdays.includes(d.value)} label={d.label} onClick={() => setSchedule({ ...schedule, weekdays: toggle(schedule.weekdays, d.value) })} />
            ))}
          </div>
        </div>
      )}

      {form.frequency === 'mensual' && (
        <div>
          <FieldLabel>Días del mes</FieldLabel>
          <div className="mt-1.5 flex flex-wrap gap-2">
            {monthDayOptions.map((d) => (
              <Segment
                key={d}
                active={schedule.monthDays.includes(d)}
                label={d === -1 ? 'Último' : String(d)}
                onClick={() => setSchedule({ ...schedule, monthDays: toggle(schedule.monthDays, d) })}
              />
            ))}
          </div>
        </div>
      )}

      {usesActivities(form.frequency) && (
        <div>
          <FieldLabel>Actividades</FieldLabel>
          <div className="mt-1.5 flex flex-wrap gap-2">
            {activityOptions.map((a) => (
              <Segment key={a.value} active={schedule.activities.includes(a.value)} label={a.label} onClick={() => setSchedule({ ...schedule, activities: toggle(schedule.activities, a.value) })} />
            ))}
          </div>
          <p className="mt-2 text-xs text-[var(--ax-muted)]">Se abre 1 hora después de terminar cada actividad elegida.</p>
        </div>
      )}

      {usesDates(form.frequency) && (
        <div>
          <FieldLabel>Fechas específicas</FieldLabel>
          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            <input className={`${inputClass} w-auto`} type="date" value={dateDraft} onChange={(e) => setDateDraft(e.target.value)} />
            <Button variant="secondary" onClick={addDate}>
              <Plus size={14} /> Agregar fecha
            </Button>
          </div>
          {schedule.dates.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-2">
              {schedule.dates.map((d) => (
                <button
                  key={d}
                  type="button"
                  aria-label={`Quitar ${formatDay(d)}`}
                  onClick={() => setSchedule({ ...schedule, dates: schedule.dates.filter((x) => x !== d) })}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-[10px] border border-[var(--ax-line)] px-3 py-1.5 text-sm text-[var(--ax-text)] hover:border-[var(--ax-line-strong)]"
                >
                  {formatDay(d)} <Trash2 size={12} aria-hidden="true" className="text-[var(--ax-muted)]" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {usesDays(form.frequency) && (
        <div>
          <FieldLabel>Hora de envío</FieldLabel>
          <div className="mt-1.5">
            <input className={`${inputClass} w-auto`} type="time" aria-label="Hora de envío" value={schedule.sendTime} onChange={(e) => setSchedule({ ...schedule, sendTime: e.target.value })} />
          </div>
          <p className="mt-2 text-xs text-[var(--ax-muted)]">Se envía el día elegido, a esta hora (hora de Panamá).</p>
        </div>
      )}
    </div>
  )
}

// Encuesta no fija: envío al momento o programado. Si ya se publicó, su envío no cambia.
export function EnvioFields({ vm }: { vm: Vista }) {
  const { form, editing, program, setProgram } = vm
  if (form.kind !== 'no_fija') return null
  if (editing?.opened) return <p className="text-sm text-[var(--ax-text-secondary)]">Esta encuesta ya se publicó, así que su envío no cambia.</p>
  return (
    <div className="grid gap-3 rounded-[14px] border border-[var(--ax-line)] p-4">
      <FieldLabel>Envío</FieldLabel>
      <div className="flex flex-wrap gap-2">
        <Segment active={!program.later} label="Publicar al momento" onClick={() => setProgram({ ...program, later: false })} />
        <Segment active={program.later} label="Programar para después" onClick={() => setProgram({ ...program, later: true })} />
      </div>
      {program.later && (
        <div>
          <input className={`${inputClass} w-auto`} type="datetime-local" aria-label="Fecha y hora de envío" value={program.at} onChange={(e) => setProgram({ ...program, at: e.target.value })} />
          <p className="mt-2 text-xs text-[var(--ax-muted)]">Hora de Panamá. Los atletas la verán y se les avisará a esa hora.</p>
        </div>
      )}
    </div>
  )
}

// Tiempo para responder, para fijas y no fijas. Con la encuesta ya abierta, no se puede bajar del tiempo transcurrido.
export function DuracionFields({ vm }: { vm: Vista }) {
  const { schedule, setSchedule, editing, elapsedHours } = vm
  return (
    <div>
      <FieldLabel>Tiempo para responder</FieldLabel>
      <div className="mt-1.5 flex flex-wrap gap-2">
        {durationOptions.map((d) => (
          <Segment key={d.value} active={schedule.openHours === d.value} disabled={d.value <= elapsedHours} label={d.label} onClick={() => setSchedule({ ...schedule, openHours: d.value })} />
        ))}
      </div>
      <p className="mt-2 text-xs text-[var(--ax-muted)]">
        Cuenta desde que se envía. Al cumplirse, la encuesta se cierra y ya no se puede responder.
        {editing && ' El cambio ajusta también el periodo que siga abierto; los ya cerrados no cambian.'}
      </p>
      {elapsedHours > 0 && <p className={[
        'mt-1 text-xs',
        'text-[var(--ax-muted)]',
      ].join(' ')}>Lleva {Math.floor(elapsedHours)} h abierta, así que los tiempos menores ya no se pueden elegir: la dejarían vencida.</p>}
    </div>
  )
}
