'use client'

import { CalendarDays, Plus } from 'lucide-react'
import { FormEvent, useState } from 'react'
import { StyledSelect } from '../../styled-select'
import { Discipline, EventType } from './types'
import { eventOptions, toDateTimeInputValue } from './utils'

export function EventComposer({
  sourceName,
  disciplines,
  divisions,
  saving,
  onSubmit,
  onCancel,
}: {
  sourceName: string
  disciplines: Discipline[]
  divisions: Array<{ id: string; name: string; athlonx_code: string | null }>
  saving: boolean
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  onCancel: () => void
}) {
  const defaultStart = toDateTimeInputValue(new Date(Date.now() + 60 * 60 * 1000))
  const defaultEnd = toDateTimeInputValue(new Date(Date.now() + 2 * 60 * 60 * 1000))
  const [eventType, setEventType] = useState<EventType>('training')
  const [disciplineId, setDisciplineId] = useState('')
  const [divisionId, setDivisionId] = useState('')

  return (
    <section className="mt-8 rounded-3xl border border-[#b4ff45]/40 bg-[#0d2730] p-6 sm:p-8">
      <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-start">
        <div>
          <p className="text-xs font-bold uppercase tracking-[.2em] text-[#b4ff45]">Nueva actividad</p>
          <h2 className="mt-2 font-display text-3xl uppercase">Crear evento</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">El evento quedará visible para los miembros activos del contexto seleccionado y generará una notificación.</p>
          <p className="mt-3 text-sm font-semibold text-[#dfffba]">Se guardará en: {sourceName}</p>
        </div>
        <CalendarDays className="text-[#b4ff45]" size={28} />
      </div>

      <form onSubmit={onSubmit} className="mt-6 grid gap-5 sm:grid-cols-2">
        <label className="block text-sm font-semibold sm:col-span-2">
          Título de la actividad
          <input
            name="title"
            required
            maxLength={160}
            placeholder="Entrenamiento general"
            className="mt-2 h-12 w-full rounded-xl border border-[#31556b] bg-[#071d2c] px-4 text-white outline-none placeholder:text-slate-500 focus:border-[#b4ff45]"
          />
        </label>

        <StyledSelect
          label="Tipo de actividad"
          name="event_type"
          value={eventType}
          onChange={(value) => setEventType(value as EventType)}
          options={eventOptions.map((option) => ({ value: option.value, label: option.label }))}
          required
        />

        <StyledSelect
          label="Disciplina"
          name="discipline_id"
          value={disciplineId}
          onChange={setDisciplineId}
          options={[{ value: '', label: 'General' }, ...disciplines.map((discipline) => ({ value: discipline.id, label: discipline.name }))]}
        />

        {divisions.length > 0 && (
          <StyledSelect
            label="División del equipo"
            name="division_id"
            value={divisionId}
            onChange={setDivisionId}
            options={[
              { value: '', label: 'Actividad general' },
              ...divisions.map((division) => ({ value: division.id, label: `${division.name} · ${division.athlonx_code || 'Código pendiente'}` })),
            ]}
          />
        )}

        <label className="block text-sm font-semibold">
          Lugar
          <input
            name="location"
            placeholder="Cancha o estadio"
            className="mt-2 h-12 w-full rounded-xl border border-[#31556b] bg-[#071d2c] px-4 text-white outline-none placeholder:text-slate-500 focus:border-[#b4ff45]"
          />
        </label>

        <label className="block text-sm font-semibold">
          Inicio
          <input
            name="starts_at"
            required
            type="datetime-local"
            defaultValue={defaultStart}
            className="mt-2 h-12 w-full rounded-xl border border-[#31556b] bg-[#071d2c] px-4 text-white outline-none focus:border-[#b4ff45]"
          />
        </label>

        <label className="block text-sm font-semibold">
          Finalización
          <input
            name="ends_at"
            required
            type="datetime-local"
            defaultValue={defaultEnd}
            className="mt-2 h-12 w-full rounded-xl border border-[#31556b] bg-[#071d2c] px-4 text-white outline-none focus:border-[#b4ff45]"
          />
        </label>

        <label className="flex items-center gap-3 text-sm font-semibold sm:col-span-2">
          <input name="all_day" type="checkbox" className="h-4 w-4 accent-[#b4ff45]" />
          Actividad de todo el día
        </label>

        <label className="block text-sm font-semibold sm:col-span-2">
          Descripción
          <textarea
            name="description"
            rows={4}
            placeholder="Agrega indicaciones, materiales o información importante."
            className="mt-2 w-full resize-y rounded-xl border border-[#31556b] bg-[#071d2c] px-4 py-3 text-white outline-none placeholder:text-slate-500 focus:border-[#b4ff45]"
          />
        </label>

        <div className="flex flex-col-reverse gap-3 sm:col-span-2 sm:flex-row sm:justify-end">
          <button type="button" onClick={onCancel} className="cursor-pointer rounded-xl border border-[#31556b] px-5 py-3 font-bold text-slate-300 transition hover:border-white/50 hover:text-white">
            Cancelar
          </button>
          <button
            type="submit"
            disabled={saving}
            className={'inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#b4ff45] px-5 py-3 font-bold text-[#07131e] transition ' +
              'hover:bg-[#d0ff8c] disabled:cursor-wait disabled:opacity-60'}
          >
            <Plus size={18} />
            {saving ? 'Guardando...' : 'Guardar evento'}
          </button>
        </div>
      </form>
    </section>
  )
}
