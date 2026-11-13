'use client'

import { PersonaPayload, TeamAffiliation } from './types'

export const visibleRoles = ['atleta', 'entrenador']
export const roleNames: Record<string, string> = { atleta: 'Atleta', entrenador: 'Entrenador', staff: 'Staff', directivo: 'Directivo', owner: 'Propietario' }
export const statusNames: Record<string, string> = { in_progress: 'En curso', finished: 'Finalizado' }
export function normalizePayload(payload: Partial<PersonaPayload> & { team_affiliations?: TeamAffiliation[] }): PersonaPayload {
  return {
    profile: payload?.profile ?? null,
    public_age: payload?.public_age ?? null,
    contact: payload?.contact ?? null,
    roles: payload?.roles ?? [],
    labels: payload?.labels ?? [],
    teams: payload?.teams ?? payload?.team_affiliations ?? [],
    organizations: payload?.organizations ?? [],
    tournaments: payload?.tournaments ?? [],
    disciplines: payload?.disciplines ?? [],
  }
}
export function pickRandom<T>(items: T[]): T | undefined {
  return items.length ? items[Math.floor(Math.random() * items.length)] : undefined
}
export function initialsOf(name: string) {
  return (
    name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join('')
      .toUpperCase() || 'AX'
  )
}
export function monthYear(value: string) {
  const date = new Date(`${value}T00:00:00`)
  const month = date.toLocaleDateString('es-PA', { month: 'long' })
  return `${month.charAt(0).toUpperCase()}${month.slice(1)} ${date.getFullYear()}`
}
export function formatDateRange(start: string | null, end: string | null) {
  if (!start && !end) return 'Fecha pendiente'
  if (start && end && monthYear(start) !== monthYear(end)) return `${monthYear(start)} — ${monthYear(end)}`
  return monthYear((start ?? end) as string)
}
