'use client'

import { statusNames } from './fixture-helpers/schedule-builders'
import { Discipline, EditValues, Modality, TeamSummary } from './types'

export function normalizeDivisionName(value: string) {
  return value.trim().toLocaleLowerCase('es-PA')
}
export function teamIdentityKey(team: {
  name: string
  handle: string | null
  organization_id?: string | null
  discipline_id?: string | null
  created_by?: string | null
  division_id?: string | null
}) {
  return `${normalizeDivisionName(team.name)}|${team.handle || ''}|${team.organization_id || team.created_by || ''}|${team.discipline_id || ''}|${team.division_id || ''}`
}
export function mergeTeamSummaries(teams: TeamSummary[]) {
  const grouped = new Map<string, TeamSummary>()
  for (const team of teams) {
    const key = teamIdentityKey(team)
    const current = grouped.get(key)
    if (!current) {
      grouped.set(key, { ...team, divisionNames: Array.from(new Set(team.divisionNames ?? [])) })
      continue
    }
    current.divisionNames = Array.from(new Set([...(current.divisionNames ?? []), ...(team.divisionNames ?? [])]))
  }
  return Array.from(grouped.values())
}
export function formatDateRange(start: string | null, end: string | null) {
  if (!start && !end) return 'Fechas por definir'
  const format = (value: string | null) => (value ? new Date(`${value}T00:00:00`).toLocaleDateString('es-PA', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Por definir')
  return start && end ? `${format(start)} - ${format(end)}` : start ? `Desde ${format(start)}` : format(end)
}
export function formatEditValue(field: keyof EditValues, value: string, disciplines: Discipline[], modalities: Modality[]) {
  if (!value) return 'Sin valor'
  if (field === 'status') return statusNames[value] || value
  if (field === 'discipline_id') return disciplines.find((discipline) => discipline.id === value)?.name || value
  if (field === 'modality_id') return modalities.find((modality) => modality.id === value)?.name || value
  return value
}
