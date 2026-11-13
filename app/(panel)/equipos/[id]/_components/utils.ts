'use client'

import { TeamDivision, Tournament, TournamentFilter } from './types'

export const roleNames: Record<string, string> = { owner: 'Propietario', atleta: 'Atleta', entrenador: 'Entrenador', staff: 'Staff', directivo: 'Directivo' }
export const staffRoles = ['owner', 'directivo', 'entrenador', 'staff']
export const statusNames: Record<string, string> = { in_progress: 'En curso', finished: 'Finalizado' }
export const participationNames: Record<Tournament['participation_type'], string> = {
  created: 'Creado por el equipo',
  participated: 'Participó con su equipo',
  created_and_participated: 'Creado y disputado',
}
export const filterLabels: Record<TournamentFilter, string> = { all: 'Todos', created: 'Creados', participated: 'Participó' }
export function filterClass(active: boolean) {
  return `cursor-pointer rounded-full px-4 py-2 text-sm font-semibold transition ${
    active ? 'bg-[var(--ax-accent)] text-[var(--ax-on-accent)]' : 'border border-[var(--ax-line)] text-[var(--ax-text)] hover:border-[var(--ax-accent-text)]'
  }`
}
export function divisionLabel(division: TeamDivision) {
  const gender = division.gender ? `${division.gender.charAt(0).toUpperCase()}${division.gender.slice(1)}` : ''
  return gender ? `${division.name} · ${gender}` : division.name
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
export function externalUrl(value: string) {
  return /^https?:\/\//i.test(value) ? value : `https://${value}`
}
