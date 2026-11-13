'use client'

import { BadgeTone } from './ui'

export type CallupRow = { fixture_id: string; division_id: string; status: string; deadline_at: string | null }

export const statusLabels: Record<string, string> = { pending: 'Pendiente', editing: 'En edición', submitted: 'Enviada', locked: 'Bloqueada', reopened: 'Reabierta' }
export const statusTones: Record<string, BadgeTone> = { Pendiente: 'warning', 'En edición': 'neutral', Enviada: 'success', Bloqueada: 'danger', Reabierta: 'warning' }
export const MAX_DATES = 3

export type Jornada = {
  key: string
  href: string
  tournamentName: string
  dateNumber: number
  calendarDate: string | null
  deadline: Date | null
  divisions: Array<{ id: string; name: string; status: string }>
}

// Mismo criterio que TournamentCallupsPanel: una lista vencida pasa a Bloqueada salvo que se haya reabierto.
export function statusOf(callup: CallupRow | undefined, deadline: Date | null) {
  const expired = deadline ? deadline.getTime() <= Date.now() : false
  if (!callup) return expired ? 'Bloqueada' : 'Pendiente'
  if (callup.status !== 'reopened' && callup.status !== 'locked' && callup.deadline_at && new Date(callup.deadline_at).getTime() <= Date.now()) return 'Bloqueada'
  return statusLabels[callup.status] || callup.status
}

export function actionLabel(statuses: string[]) {
  if (statuses.every((status) => status === 'Bloqueada')) return 'Ver convocatoria'
  if (statuses.every((status) => status === 'Enviada' || status === 'Bloqueada')) return 'Revisar convocatoria'
  if (statuses.some((status) => status === 'En edición' || status === 'Reabierta')) return 'Continuar convocatoria'
  return 'Preparar convocatoria'
}

export const shortDay = (date: Date) => new Intl.DateTimeFormat('es-PA', { weekday: 'short' }).format(date).replace('.', '')
export const shortMonth = (date: Date) => new Intl.DateTimeFormat('es-PA', { month: 'short' }).format(date).replace('.', '')
export const time = (date: Date) => new Intl.DateTimeFormat('es-PA', { hour: '2-digit', minute: '2-digit', hour12: false }).format(date)

export function formatDeadline(date: Date) {
  return `${shortDay(date)} ${date.getDate()} ${shortMonth(date)} · ${time(date)}`
}
