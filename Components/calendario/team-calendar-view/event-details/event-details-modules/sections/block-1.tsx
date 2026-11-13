'use client'

import Link from 'next/link'
import { CalendarDays, Clock3, MapPin, Users, X } from 'lucide-react'
import { eventIndicator, formatEventDate, formatTimeRange } from '../../../utils'
import type { EventdetailsVm } from '../hooks/use-event-details-state'

export function EventdetailsBlock1({ vm }: { vm: EventdetailsVm }) {
  const { event, canManage, saving, onClose, onDelete, option, Icon, tournamentId, setEditing } = vm
  return (
    <>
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
        <p className="flex items-start gap-3">
          <CalendarDays size={17} className="mt-0.5 shrink-0 text-[#b4ff45]" />
          <span className="capitalize">{formatEventDate(event)}</span>
        </p>
        <p className="flex items-start gap-3">
          <Clock3 size={17} className="mt-0.5 shrink-0 text-[#b4ff45]" />
          <span>{formatTimeRange(event)}</span>
        </p>
        <p className="flex items-start gap-3">
          <Users size={17} className="mt-0.5 shrink-0 text-[#b4ff45]" />
          <span className="flex items-center gap-2">
            <span className={`h-2 w-2 rounded-full ${eventIndicator(event).dotClass}`} />
            {event.source_name}
            {event.division_name ? ` · ${event.division_name}` : ''}
          </span>
        </p>
        {event.location && (
          <p className="flex items-start gap-3">
            <MapPin size={17} className="mt-0.5 shrink-0 text-[#b4ff45]" />
            <span>{event.location}</span>
          </p>
        )}
      </div>
      {event.description && <p className="mt-5 border-t border-white/10 pt-5 text-sm leading-6 text-slate-400">{event.description}</p>}
      {tournamentId && (
        <div className="mt-5 border-t border-white/10 pt-5">
          <Link
            href={`/torneos/ver/${tournamentId}?tab=convocatorias`}
            className="inline-flex w-full items-center justify-center rounded-lg bg-[#b4ff45] px-4 py-3 text-sm font-bold text-[#07131e] transition hover:bg-[#d0ff8c]"
          >
            Gestionar convocatoria
          </Link>
        </div>
      )}
      {canManage && (
        <div className="mt-5 flex flex-col gap-3 border-t border-white/10 pt-5 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={() => setEditing(true)}
            className={'inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#31556b] px-4 py-2.5 text-sm font-bold text-slate-200 ' +
              'hover:border-[#b4ff45] hover:text-white'}
          >
            Editar
          </button>
          <button
            type="button"
            onClick={() => void onDelete(event.id)}
            disabled={saving}
            className={'inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#ff7d88]/50 px-4 py-2.5 text-sm font-bold ' +
              'text-[#ff9ca5] hover:border-[#ff7d88] hover:text-white disabled:opacity-50'}
          >
            Eliminar
          </button>
        </div>
      )}
    </>
  )
}
