import { isFootballBracketSize, isFootballFormat, isFootballTiebreakMode } from '../../../../../lib/football-knockout'

// Reglas de la modalidad de fútbol al crear el torneo. Devuelve el primer problema, o null si todo está bien.
export function footballRulesIssue(v: {
  isFootball: boolean
  isFootballKnockout: boolean
  parsedMaxTeams: number
  competitionFormat: string
  parsedLegs: number
  parsedPlayoffTeams: number
  selectedRule: { players_on_field?: number | null } | null | undefined
  parsedCourts: number
  parsedMaxRosterSize: number
  parsedHalfDuration: number
  parsedHalftimeDuration: number
  parsedIntervalDuration: number
  tiebreakMode: string
  parsedExtraHalfDuration: number
  parsedExtraHalftimeDuration: number
  rulesError: string
}): string | null {
  if (v.isFootball && !v.isFootballKnockout) return 'Por ahora el fútbol está disponible en las modalidades 5 vs 5 y 8 vs 8.'
  if (v.isFootballKnockout && !isFootballFormat(v.competitionFormat)) return 'Elige el formato: eliminación directa o liga.'
  const knockout = v.competitionFormat === 'knockout'
  if (v.isFootballKnockout && knockout && !isFootballBracketSize(v.parsedMaxTeams)) return 'La eliminación directa admite 2, 4, 8, 16, 32 o 64 equipos.'
  if (v.isFootballKnockout && !knockout) {
    if (!Number.isInteger(v.parsedMaxTeams) || v.parsedMaxTeams < 2 || v.parsedMaxTeams > 64) return 'La liga admite de 2 a 64 equipos.'
    if (![1, 2, 3, 4].includes(v.parsedLegs)) return 'Elige de 1 a 4 vueltas.'
    if (v.competitionFormat === 'league_playoffs' && (![2, 4, 8].includes(v.parsedPlayoffTeams) || v.parsedPlayoffTeams > v.parsedMaxTeams))
      return 'La fase final no puede tener más equipos que la liga.'
  }
  if (v.isFootballKnockout && v.selectedRule?.players_on_field && v.parsedMaxRosterSize < v.selectedRule.players_on_field)
    return `La plantilla máxima no puede ser menor que los ${v.selectedRule.players_on_field} jugadores en cancha.`
  if (
    v.isFootballKnockout &&
    (!isFootballTiebreakMode(v.tiebreakMode) ||
      (v.tiebreakMode === 'extra_time' &&
        (!Number.isInteger(v.parsedExtraHalfDuration) ||
          v.parsedExtraHalfDuration < 1 ||
          v.parsedExtraHalfDuration > 60 ||
          !Number.isInteger(v.parsedExtraHalftimeDuration) ||
          v.parsedExtraHalftimeDuration < 0 ||
          v.parsedExtraHalftimeDuration > 30)))
  )
    return 'Revisa el desempate: cada tiempo extra va de 1 a 60 minutos y su descanso de 0 a 30.'
  if (
    v.isFootball &&
    (!v.selectedRule ||
      !v.competitionFormat ||
      !Number.isInteger(v.parsedCourts) ||
      ![1, 2].includes(v.parsedCourts) ||
      !Number.isInteger(v.parsedMaxTeams) ||
      (knockout ? !isFootballBracketSize(v.parsedMaxTeams) : v.parsedMaxTeams < 2 || v.parsedMaxTeams > 64) ||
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
