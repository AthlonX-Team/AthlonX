'use client'

import Link from 'next/link'
import { CalendarDays, Clock3, MapPin, Users, X } from 'lucide-react'
import { FormEvent, useEffect, useState } from 'react'
import { StyledSelect } from '../../../styled-select'
import { CalendarEvent, EventType, EventUpdateInput } from '../types'
import { eventIndicator, eventOption, eventOptions, formatEventDate, formatTimeRange, toDateTimeInputValue } from '../utils'
import { createEventdetailsPart1 } from './event-details-modules/actions/part-1'
import { useEventdetailsState } from './event-details-modules/hooks/use-event-details-state'
import { useEventdetailsSync } from './event-details-modules/hooks/use-event-details-sync'
import { EventdetailsBlock1 } from './event-details-modules/sections/block-1'

export function EventDetails({
  event,
  canManage,
  saving,
  onClose,
  onSave,
  onDelete,
}: {
  event: CalendarEvent
  canManage: boolean
  saving: boolean
  onClose: () => void
  onSave: (eventId: string, input: EventUpdateInput) => Promise<boolean>
  onDelete: (eventId: string) => Promise<boolean>
}) {
  const estado = useEventdetailsState({ event, canManage, saving, onClose, onSave, onDelete })
  const r0 = createEventdetailsPart1({ ...estado })
  const todo = { ...estado, ...r0 }
  const {
    editing,
    setEditing,
    title,
    setTitle,
    eventType,
    setEventType,
    startsAt,
    setStartsAt,
    endsAt,
    setEndsAt,
    location,
    setLocation,
    description,
    setDescription,
    allDay,
    setAllDay,
    submitUpdate,
  } = todo

  if (editing) {
    return (
      <section className="rounded-3xl border border-[#b4ff45]/30 bg-[#0d2730] p-6">
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.2em] text-[#b4ff45]">Editar actividad</p>
            <h2 className="mt-2 font-heading text-xl font-bold">Actualizar información</h2>
          </div>
          <button type="button" onClick={() => setEditing(false)} aria-label="Cerrar edición" className="cursor-pointer rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={submitUpdate} className="mt-5 space-y-4">
          <label className="block text-sm font-semibold">
            Título
            <input
              value={title}
              onChange={(formEvent) => setTitle(formEvent.target.value)}
              required
              maxLength={160}
              className="mt-2 h-11 w-full rounded-lg border border-[#31556b] bg-[#071d2c] px-3 text-white outline-none focus:border-[#b4ff45]"
            />
          </label>
          <StyledSelect
            label="Tipo de actividad"
            value={eventType}
            onChange={(value) => setEventType(value as EventType)}
            options={eventOptions.map((item) => ({ value: item.value, label: item.label }))}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-semibold">
              Inicio
              <input
                value={startsAt}
                onChange={(formEvent) => setStartsAt(formEvent.target.value)}
                required
                type="datetime-local"
                className="mt-2 h-11 w-full rounded-lg border border-[#31556b] bg-[#071d2c] px-3 text-white outline-none focus:border-[#b4ff45]"
              />
            </label>
            <label className="block text-sm font-semibold">
              Finalización
              <input
                value={endsAt}
                onChange={(formEvent) => setEndsAt(formEvent.target.value)}
                required
                type="datetime-local"
                className="mt-2 h-11 w-full rounded-lg border border-[#31556b] bg-[#071d2c] px-3 text-white outline-none focus:border-[#b4ff45]"
              />
            </label>
          </div>
          <label className="block text-sm font-semibold">
            Lugar
            <input
              value={location}
              onChange={(formEvent) => setLocation(formEvent.target.value)}
              className="mt-2 h-11 w-full rounded-lg border border-[#31556b] bg-[#071d2c] px-3 text-white outline-none focus:border-[#b4ff45]"
            />
          </label>
          <label className="block text-sm font-semibold">
            Descripción
            <textarea
              value={description}
              onChange={(formEvent) => setDescription(formEvent.target.value)}
              rows={4}
              className="mt-2 w-full resize-y rounded-lg border border-[#31556b] bg-[#071d2c] px-3 py-2 text-white outline-none focus:border-[#b4ff45]"
            />
          </label>
          <label className="flex items-center gap-3 text-sm font-semibold">
            <input checked={allDay} onChange={(formEvent) => setAllDay(formEvent.target.checked)} type="checkbox" className="h-4 w-4 accent-[#b4ff45]" />
            Actividad de todo el día
          </label>
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="cursor-pointer rounded-lg border border-[#31556b] px-4 py-2.5 text-sm font-bold text-slate-300 hover:border-white/50 hover:text-white"
            >
              Cancelar
            </button>
            <button type="submit" disabled={saving} className="cursor-pointer rounded-lg bg-[#b4ff45] px-4 py-2.5 text-sm font-bold text-[#07131e] disabled:opacity-50">
              {saving ? 'Guardando...' : 'Guardar cambios'}
            </button>
          </div>
        </form>
      </section>
    )
  }
  useEventdetailsSync(todo)
  return (
    <section className="rounded-3xl border border-[#b4ff45]/30 bg-[#0d2730] p-6">
      <EventdetailsBlock1 vm={todo} />
    </section>
  )
}
