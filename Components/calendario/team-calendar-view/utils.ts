'use client'

import { Dumbbell, Gamepad2, NotebookPen, Trophy, Users } from 'lucide-react';
import { CalendarEvent, EventOption, EventType } from './types';

export const eventOptions: EventOption[] = [
  { value: 'training', label: 'Entrenamiento', icon: Dumbbell, color: 'text-cyan-300' },
  { value: 'match', label: 'Partido', icon: Trophy, color: 'text-amber-300' },
  { value: 'game', label: 'Juego adicional', icon: Gamepad2, color: 'text-violet-300' },
  { value: 'meeting', label: 'Reunión', icon: Users, color: 'text-emerald-300' },
  { value: 'other', label: 'Otra actividad', icon: NotebookPen, color: 'text-slate-300' },
]
export const weekDays = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']
export const calendarEventFields = 'id, created_by, event_type, title, description, location, starts_at, ends_at, all_day, created_at, updated_at'
export const teamCalendarEventSelect = `team_id, division_id, ${calendarEventFields}`
export const organizationCalendarEventSelect = `organization_id, ${calendarEventFields}`
export function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}
export function endOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1)
}
export function toDateTimeInputValue(date: Date) {
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60 * 1000)
  return localDate.toISOString().slice(0, 16)
}
export function dateStart(value: string) {
  return new Date(`${value}T00:00:00`).toISOString()
}
export function dateEnd(value: string) {
  return new Date(`${value}T23:59:59`).toISOString()
}
export function formatEventTime(event: CalendarEvent) {
  if (event.all_day) return 'Todo el día'
  return new Intl.DateTimeFormat('es-PA', {
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(event.starts_at))
}
export function formatEventDate(event: CalendarEvent) {
  return new Intl.DateTimeFormat('es-PA', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(event.starts_at))
}
export function formatTimeRange(event: CalendarEvent) {
  if (event.all_day) return 'Todo el día'
  const formatter = new Intl.DateTimeFormat('es-PA', {
    hour: 'numeric',
    minute: '2-digit',
  })
  return `${formatter.format(new Date(event.starts_at))} - ${formatter.format(new Date(event.ends_at))}`
}
export function isSameDay(left: Date, right: Date) {
  return left.getFullYear() === right.getFullYear()
    && left.getMonth() === right.getMonth()
    && left.getDate() === right.getDate()
}
export function eventOverlapsDay(event: CalendarEvent, day: Date) {
  return new Date(event.ends_at) > startOfDay(day) && new Date(event.starts_at) < endOfDay(day)
}
export function eventOption(value: EventType) {
  return eventOptions.find((option) => option.value === value) || eventOptions[eventOptions.length - 1]
}
export function eventIndicator(event: Pick<CalendarEvent, 'event_type' | 'source_type'>) {
  if (event.event_type === 'match') {
    return { label: 'Partido o torneo', dotClass: 'bg-amber-300' }
  }

  if (event.event_type === 'meeting') {
    return { label: 'Reunión importante', dotClass: 'bg-red-400' }
  }

  if (event.event_type === 'game') {
    return { label: 'Otra actividad', dotClass: 'bg-violet-300' }
  }

  if (event.event_type === 'other') {
    return { label: 'Otra actividad', dotClass: 'bg-cyan-300' }
  }

  return event.source_type === 'organization'
    ? { label: 'Organización', dotClass: 'bg-blue-400' }
    : { label: 'Equipo', dotClass: 'bg-[#b4ff45]' }
}
