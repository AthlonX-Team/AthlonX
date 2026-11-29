'use client'

import { dayKey, itemKind, CalendarView, FeedItem } from '../../../lib/athlete-calendar'
import { Editor } from './types'

const allViews: Array<{ id: CalendarView; label: string }> = [
  { id: 'mes', label: 'Mes' },
  { id: 'semana', label: 'Semana' },
  { id: 'dia', label: 'Día' },
  { id: 'agenda', label: 'Agenda' },
  { id: 'linea', label: 'Línea de tiempo' },
]
// Vistas ocultas del selector. Se conserva su código para volver a mostrarlas quitándolas de esta lista.
const hiddenViews: CalendarView[] = ['agenda']
export const views = allViews.filter((view) => !hiddenViews.includes(view.id))
export const responses = [
  { id: 'voy', label: 'Voy' },
  { id: 'tal_vez', label: 'Tal vez' },
  { id: 'no_voy', label: 'No voy' },
] as const
export const teamChipColor: Record<string, string> = { training: '#4ea8ff', match: '#b4ff45', meeting: '#a78bfa', other: '#ff9f43' }
export const teamEventTypes = [
  { id: 'training', label: 'Entrenamiento' },
  { id: 'match', label: 'Partido' },
  { id: 'meeting', label: 'Reunión' },
  { id: 'other', label: 'Otro' },
] as const
export const audienceLabels: Record<string, string> = { division: 'División', staff: 'Cuerpo técnico', person: 'Persona específica' }

// Colores de Figma: Partido lima, Entrenamiento azul, Torneo naranja, Convocatoria violeta, Personal gris, Organización blanco.
// Color de cada evento: en actividades personales, el del tipo que eligió la persona; si no, el de su categoría.
export function colorOf(item: FeedItem) {
  if (item.source === 'personal' && item.type_color) return item.type_color
  return kindColor[itemKind(item)]
}
export const kindColor: Record<string, string> = {
  partido: '#b4ff45',
  entrenamiento: '#7fc8ff',
  torneo: '#ffb45c',
  convocatoria: '#c9a7ff',
  personal: '#91a8ba',
  organizacion: '#e8eef3',
  otro: '#91a8ba',
  feriado: '#f59e9e',
}
export function monthLabel(date: Date) {
  const name = date.toLocaleDateString('es-PA', { month: 'long' })
  return `${name.charAt(0).toUpperCase()}${name.slice(1)} ${date.getFullYear()}`
}

// Asistencia del evento como encuesta, igual que en el panel de Entrenamiento.
export function toEditor(item: FeedItem | null, anchor: Date): Editor {
  const start = item ? new Date(item.starts_at) : new Date(anchor.getFullYear(), anchor.getMonth(), anchor.getDate(), 18, 0)
  const end = item ? new Date(item.ends_at) : new Date(start.getTime() + 60 * 60 * 1000)
  const hhmm = (d: Date) => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
  return {
    scope: item?.source === 'team' || item?.source === 'organization' ? (item.owner_id ?? 'personal') : 'personal',
    eventType: item?.source === 'team' || item?.source === 'organization' ? item.event_type : 'training',
    typeId: item?.source === 'personal' ? (item.type_id ?? null) : null,
    id: item ? item.id : null,
    title: item?.title ?? '',
    description: item?.description ?? '',
    location: item?.location ?? '',
    date: dayKey(start),
    start: hhmm(start),
    end: hhmm(end),
    repeat: item?.repeat_rule ?? 'none',
    repeatUntil: item?.repeat_until ? dayKey(new Date(item.repeat_until)) : '',
    reminders: item?.reminder_minutes ?? [],
    division: item?.division_id ?? '',
    audience: (item?.audience ?? 'team') as Editor['audience'],
    personIds: item?.audience_user_ids ?? [],
  }
}

// Clase de los paneles laterales del calendario.
export const panelClass = 'rounded-[14px] border border-[var(--ax-line)] bg-[var(--ax-surface)] p-5'
