'use client'

import { useEffect, useState } from 'react'
import { Callup, CallupRule, FixtureDate } from './types'

export const defaultRule: CallupRule = { tournament_id: '', max_players: 13, active_players: 12, inactive_players: 1, lock_hours_before: 24 }
export const statusLabels: Record<string, string> = { pending: 'Pendiente', editing: 'En edición', submitted: 'Enviada', locked: 'Bloqueada', reopened: 'Reabierta' }
export function normalizeDivisionName(value: string | null | undefined) {
  return (value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase()
}
export function sameIds(left: string[], right: string[]) {
  if (left.length !== right.length) return false
  const rightSet = new Set(right)
  return left.every((id) => rightSet.has(id))
}
export function formatDeadline(value: string) {
  return new Intl.DateTimeFormat('es-PA', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value))
}
export function toDateTimeLocal(value: string | null) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  const offset = date.getTimezoneOffset()
  const localDate = new Date(date.getTime() - offset * 60 * 1000)
  return localDate.toISOString().slice(0, 16)
}
export function formatFixtureDate(fixture: FixtureDate) {
  const date = fixture.calendarDate ? new Intl.DateTimeFormat('es-PA', { day: 'numeric', month: 'short' }).format(new Date(`${fixture.calendarDate}T12:00:00`)) : `Fecha ${fixture.dateNumber}`
  return `${date} · ${fixture.matches.length} partido${fixture.matches.length === 1 ? '' : 's'}`
}
export function displayStatus(callup: Callup | undefined) {
  if (!callup) return 'Pendiente'
  if (callup.status !== 'reopened' && callup.status !== 'locked' && new Date(callup.deadline_at).getTime() <= Date.now()) return 'Bloqueada'
  return statusLabels[callup.status] || callup.status
}
export function getFixtureDeadline(fixture: FixtureDate | null, tournamentStartDate: string | null | undefined, lockHours: number, override?: string | null) {
  if (!fixture) return null
  if (override) return override
  const date = fixture.calendarDate || tournamentStartDate
  if (!date) return null
  const times = fixture.matches
    .map((match) => match.scheduled_time)
    .filter((time): time is string => Boolean(time))
    .sort()
  const deadline = new Date(`${date}T${(times[0] || '23:59:59').slice(0, 8)}`)
  if (Number.isNaN(deadline.getTime())) return null
  return new Date(deadline.getTime() - lockHours * 60 * 60 * 1000).toISOString()
}
export function useCountdown(deadline: string | null) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (!deadline) return
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [deadline])
  const remaining = deadline ? Math.max(0, new Date(deadline).getTime() - now) : null
  return { remaining, expired: remaining !== null && remaining <= 0 }
}
export function formatCountdown(remaining: number | null) {
  if (remaining === null) return '--:--:--'
  const totalSeconds = Math.floor(remaining / 1000)
  const days = Math.floor(totalSeconds / 86400)
  const hours = Math.floor((totalSeconds % 86400) / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  return `${days > 0 ? `${days}d ` : ''}${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}
