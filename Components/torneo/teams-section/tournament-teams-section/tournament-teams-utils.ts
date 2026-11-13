import type { AvailableTeam, Division } from '../types'

// Compara nombres de división sin acentos ni mayúsculas.
export function normalizeDivisionName(name: string) {
  return name
    .toLowerCase()
    .replace(/[àáâãäå]/g, 'a')
    .replace(/[èéêë]/g, 'e')
    .replace(/[ìíîï]/g, 'i')
    .replace(/[òóôõö]/g, 'o')
    .replace(/[ùúûü]/g, 'u')
}

// Un equipo puede entrar a una división si no tiene divisiones declaradas o si una coincide con ella.
export function isCompatible(team: AvailableTeam, divisionId: string, allDivisions: Division[]) {
  const division = allDivisions.find((item) => item.id === divisionId)
  if (!division) return false
  return !team.divisionNames?.length || team.divisionNames.some((name) => normalizeDivisionName(name) === normalizeDivisionName(division.name))
}
