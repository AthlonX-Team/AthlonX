import { footballEight } from '../../../../../lib/football-eight'

// Reglas de la modalidad de fútbol al crear el torneo. Devuelve el primer problema, o null si todo está bien.
export function footballRulesIssue(v: {
  isFootball: boolean
  isFootball8: boolean
  parsedMaxTeams: number
  competitionFormat: string
  selectedRule: unknown
  parsedCourts: number
  parsedMaxRosterSize: number
  parsedHalfDuration: number
  parsedHalftimeDuration: number
  parsedIntervalDuration: number
  rulesError: string
}): string | null {
  if (v.isFootball && !v.isFootball8) return 'Actualmente solo está disponible la modalidad Fútbol 8 vs 8.'
  if (v.isFootball8 && (v.parsedMaxTeams !== footballEight.maxTeams || v.competitionFormat !== footballEight.format)) return 'Fútbol 8 vs 8 requiere 16 equipos y eliminación directa.'
  if (
    v.isFootball &&
    (!v.selectedRule ||
      !v.competitionFormat ||
      !Number.isInteger(v.parsedCourts) ||
      ![1, 2].includes(v.parsedCourts) ||
      !Number.isInteger(v.parsedMaxTeams) ||
      v.parsedMaxTeams !== footballEight.maxTeams ||
      !Number.isInteger(v.parsedMaxRosterSize) ||
      v.parsedMaxRosterSize < 1 ||
      !Number.isInteger(v.parsedHalfDuration) ||
      v.parsedHalfDuration < 1 ||
      v.parsedHalfDuration > 120 ||
      !Number.isInteger(v.parsedHalftimeDuration) ||
      v.parsedHalftimeDuration < 0 ||
      v.parsedHalftimeDuration > 60 ||
      !Number.isInteger(v.parsedIntervalDuration) ||
      v.parsedIntervalDuration < 0 ||
      v.parsedIntervalDuration > 120)
  )
    return v.rulesError || 'Completa correctamente la configuración de la modalidad de fútbol.'
  return null
}
