'use client'

import Link from 'next/link'
import { CalendarDays, Clock3, MapPin, Users, X } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { StyledSelect } from '../../../styled-select'
import { CalendarEvent, EventType, EventUpdateInput } from '../types';
import { eventIndicator, eventOption, eventOptions, formatEventDate, formatTimeRange, toDateTimeInputValue } from '../utils';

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
  const option = eventOption(event.event_type)
  const Icon = option.icon
  const tournamentId = event.id.startsWith('tournament:') ? event.id.slice('tournament:'.length) : null
  const [editing, setEditing] = useState(false)
  const [title, setTitle] = useState(event.title)
  const [eventType, setEventType] = useState<EventType>(event.event_type)
  const [startsAt, setStartsAt] = useState(toDateTimeInputValue(new Date(event.starts_at)))
  const [endsAt, setEndsAt] = useState(toDateTimeInputValue(new Date(event.ends_at)))
  const [location, setLocation] = useState(event.location || '')
  const [description, setDescription] = useState(event.description || '')
  const [allDay, setAllDay] = useState(event.all_day)

  useEffect(() => {
    setEditing(false)
    setTitle(event.title)
    setEventType(event.event_type)
    setStartsAt(toDateTimeInputValue(new Date(event.starts_at)))
    setEndsAt(toDateTimeInputValue(new Date(event.ends_at)))
    setLocation(event.location || '')
    setDescription(event.description || '')
    setAllDay(event.all_day)
  }, [event])

  async function submitUpdate(formEvent: FormEvent<HTMLFormElement>) {
    formEvent.preventDefault()
    if (!title.trim() || !startsAt || !endsAt) return
    if (new Date(endsAt) <= new Date(startsAt)) return

    const saved = await onSave(event.id, {
      event_type: eventType,
      title: title.trim(),
      description: description.trim() || null,
      location: location.trim() || null,
      starts_at: new Date(startsAt).toISOString(),
      ends_at: new Date(endsAt).toISOString(),
      all_day: allDay,
    })

    if (saved) setEditing(false)
  }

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
            <input value={title} onChange={(formEvent) => setTitle(formEvent.target.value)} required maxLength={160} className="mt-2 h-11 w-full rounded-lg border border-[#31556b] bg-[#071d2c] px-3 text-white outline-none focus:border-[#b4ff45]" />
          </label>
          <StyledSelect label="Tipo de actividad" value={eventType} onChange={(value) => setEventType(value as EventType)} options={eventOptions.map((item) => ({ value: item.value, label: item.label }))} />
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-semibold">
              Inicio
              <input value={startsAt} onChange={(formEvent) => setStartsAt(formEvent.target.value)} required type="datetime-local" className="mt-2 h-11 w-full rounded-lg border border-[#31556b] bg-[#071d2c] px-3 text-white outline-none focus:border-[#b4ff45]" />
            </label>
            <label className="block text-sm font-semibold">
              Finalización
              <input value={endsAt} onChange={(formEvent) => setEndsAt(formEvent.target.value)} required type="datetime-local" className="mt-2 h-11 w-full rounded-lg border border-[#31556b] bg-[#071d2c] px-3 text-white outline-none focus:border-[#b4ff45]" />
            </label>
          </div>
          <label className="block text-sm font-semibold">
            Lugar
            <input value={location} onChange={(formEvent) => setLocation(formEvent.target.value)} className="mt-2 h-11 w-full rounded-lg border border-[#31556b] bg-[#071d2c] px-3 text-white outline-none focus:border-[#b4ff45]" />
          </label>
          <label className="block text-sm font-semibold">
            Descripción
            <textarea value={description} onChange={(formEvent) => setDescription(formEvent.target.value)} rows={4} className="mt-2 w-full resize-y rounded-lg border border-[#31556b] bg-[#071d2c] px-3 py-2 text-white outline-none focus:border-[#b4ff45]" />
          </label>
          <label className="flex items-center gap-3 text-sm font-semibold">
            <input checked={allDay} onChange={(formEvent) => setAllDay(formEvent.target.checked)} type="checkbox" className="h-4 w-4 accent-[#b4ff45]" />
            Actividad de todo el día
          </label>
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button type="button" onClick={() => setEditing(false)} className="cursor-pointer rounded-lg border border-[#31556b] px-4 py-2.5 text-sm font-bold text-slate-300 hover:border-white/50 hover:text-white">Cancelar</button>
            <button type="submit" disabled={saving} className="cursor-pointer rounded-lg bg-[#b4ff45] px-4 py-2.5 text-sm font-bold text-[#07131e] disabled:opacity-50">{saving ? 'Guardando...' : 'Guardar cambios'}</button>
          </div>
        </form>
      </section>
    )
  }

  return (
    <section className="rounded-3xl border border-[#b4ff45]/30 bg-[#0d2730] p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <span className={`relative rounded-xl bg-white/10 p-3 ${option.color}`}>
            <Icon size={22} />
          </span>
          <div>
            <p className="text-xs font-bold uppercase tracking-[.2em] text-[#b4ff45]">Detalle de actividad</p>
            <h2 className="mt-2 font-heading text-xl font-bold">{event.title}</h2>
          </div>
        </div>
        <button type="button" onClick={onClose} aria-label="Cerrar detalle" className="cursor-pointer rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white">
          <X size={18} />
        </button>
      </div>
      <div className="mt-5 space-y-3 border-t border-white/10 pt-5 text-sm text-slate-300">
        <p className="flex items-start gap-3"><CalendarDays size={17} className="mt-0.5 shrink-0 text-[#b4ff45]" /><span className="capitalize">{formatEventDate(event)}</span></p>
        <p className="flex items-start gap-3"><Clock3 size={17} className="mt-0.5 shrink-0 text-[#b4ff45]" /><span>{formatTimeRange(event)}</span></p>
        <p className="flex items-start gap-3">
          <Users size={17} className="mt-0.5 shrink-0 text-[#b4ff45]" />
          <span className="flex items-center gap-2">
            <span className={`h-2 w-2 rounded-full ${eventIndicator(event).dotClass}`} />
            {event.source_name}
           {event.division_name ? ` · ${event.division_name}` : ''}
          </span>
        </p>
        {event.location && <p className="flex items-start gap-3"><MapPin size={17} className="mt-0.5 shrink-0 text-[#b4ff45]" /><span>{event.location}</span></p>}
      </div>
      {event.description && <p className="mt-5 border-t border-white/10 pt-5 text-sm leading-6 text-slate-400">{event.description}</p>}
      {tournamentId && (
        <div className="mt-5 border-t border-white/10 pt-5">
          <Link href={`/torneos/ver/${tournamentId}?tab=convocatorias`} className="inline-flex w-full items-center justify-center rounded-lg bg-[#b4ff45] px-4 py-3 text-sm font-bold text-[#07131e] transition hover:bg-[#d0ff8c]">
            Gestionar convocatoria
          </Link>
        </div>
      )}
      {canManage && (
        <div className="mt-5 flex flex-col gap-3 border-t border-white/10 pt-5 sm:flex-row sm:justify-end">
          <button type="button" onClick={() => setEditing(true)} className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#31556b] px-4 py-2.5 text-sm font-bold text-slate-200 hover:border-[#b4ff45] hover:text-white">
            Editar
          </button>
          <button type="button" onClick={() => void onDelete(event.id)} disabled={saving} className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#ff7d88]/50 px-4 py-2.5 text-sm font-bold text-[#ff9ca5] hover:border-[#ff7d88] hover:text-white disabled:opacity-50">
            Eliminar
          </button>
        </div>
      )}
    </section>
  )
}
