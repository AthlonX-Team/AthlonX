// Fútbol por eliminación directa (5 vs 5 y 8 vs 8). Las reglas de cada modalidad (jugadores en cancha,
// plantilla, tiempos) vienen de sport_modality_rules; el formulario del torneo puede ajustarlas.
// Las tarjetas y demás reglas comunes del fútbol están en lib/football.ts.

// Modalidades de fútbol que se juegan con llave de eliminación directa.
export const footballBracketModalities = ['futbol-5', 'futbol-8'] as const

export function isFootballBracketModality(code?: string | null) {
  return footballBracketModalities.includes(code as (typeof footballBracketModalities)[number])
}

// Tamaños de llave admitidos: de la final directa a treintaidosavos.
export const footballBracketSizes = [2, 4, 8, 16, 32, 64] as const

const roundNames: Record<number, string> = {
  2: 'Final',
  4: 'Semifinales',
  8: 'Cuartos de final',
  16: 'Octavos de final',
  32: 'Dieciseisavos de final',
  64: 'Treintaidosavos de final',
}

// Nombre de la ronda según cuántos equipos quedan (el mismo que guarda la base de datos).
export function footballRoundName(size: number) {
  return roundNames[size] ?? `Ronda de ${size}`
}

export function isFootballBracketSize(size: number) {
  return footballBracketSizes.includes(size as (typeof footballBracketSizes)[number])
}

// Recorrido de la llave, por ejemplo: "Octavos → cuartos → semifinales → final".
export function footballBracketPath(size: number) {
  if (!isFootballBracketSize(size)) return ''
  const rounds: string[] = []
  for (let teams = size; teams >= 2; teams /= 2) rounds.push(footballRoundName(teams).replace(' de final', ''))
  return rounds.map((round, index) => (index === 0 ? round : round.toLowerCase())).join(' → ')
}

export function footballBracketSizeLabel(size: number) {
  return size === 2 ? '2 equipos · final directa' : `${size} equipos · ${footballRoundName(size).replace(' de final', '').toLowerCase()}`
}

// Cómo se define un empate al terminar el tiempo reglamentario.
export type FootballTiebreakMode = 'extra_time' | 'penalties'

export const footballTiebreakOptions: { value: FootballTiebreakMode; label: string }[] = [
  { value: 'extra_time', label: 'Tiempo extra y penales' },
  { value: 'penalties', label: 'Penales directos' },
]

export function isFootballTiebreakMode(value?: string | null): value is FootballTiebreakMode {
  return value === 'extra_time' || value === 'penalties'
}

// Valores iniciales del formulario cuando la modalidad no trae los suyos.
export const footballDefaults = {
  format: 'knockout',
  maxTeams: 16,
  intervalMinutes: 10,
  tiebreakMode: 'extra_time' as FootballTiebreakMode,
  extraHalfMinutes: 5,
  extraHalftimeMinutes: 0,
} as const

// Texto del desempate para avisos y resúmenes.
export function footballTiebreakSummary(mode: FootballTiebreakMode, extraHalfMinutes: number, extraHalftimeMinutes: number) {
  if (mode === 'penalties') return 'Si hay empate: penales directos.'
  const pause = extraHalftimeMinutes > 0 ? ` con ${extraHalftimeMinutes} min de descanso` : ' sin descanso'
  return `Si hay empate: tiempo extra de 2 × ${extraHalfMinutes} min${pause} y, si persiste, penales.`
}

type FootballScoringEvent = {
  teamId?: string | null
  eventType: string
  points?: number | null
  isCorrected?: boolean
}

// Calcula el marcador oficial usando únicamente los eventos de fútbol.
export function footballScoreFromEvents(events: FootballScoringEvent[], localTeamId: string, visitorTeamId: string) {
  return events.reduce(
    (score, event) => {
      if (event.isCorrected || !['goal', 'penalty_kick'].includes(event.eventType)) {
        return score
      }

      const points = event.points || 0
      if (event.teamId === localTeamId) score.local += points
      if (event.teamId === visitorTeamId) score.visitor += points
      return score
    },
    { local: 0, visitor: 0 }
  )
}

// Siguiente paso del partido al pulsar el botón de periodo. El tiempo extra son dos tiempos (con o sin
// descanso); los penales llegan tras el segundo tiempo extra o, en modo penales, tras el reglamentario.
export function footballNextPhase(period: string, paused: boolean, tied: boolean, mode: FootballTiebreakMode = 'extra_time') {
  if (period === 'first_half') return 'halftime'
  if (period === 'second_half' && paused) return 'second_half'
  if (period === 'second_half') return tied ? (mode === 'penalties' ? 'penalty_shootout' : 'extra_time_ready') : 'finished'
  if (period === 'extra_first_half' && paused) return 'extra_time'
  if (period === 'extra_first_half') return 'extra_halftime'
  if (period === 'extra_second_half' && paused) return 'extra_second_half'
  if (period === 'extra_second_half') return tied ? 'penalty_shootout' : 'finished'
  return 'penalty_shootout'
}

export function shootoutWinner(local: number | null | undefined, visitor: number | null | undefined) {
  if (!Number.isInteger(local) || !Number.isInteger(visitor) || local! < 0 || visitor! < 0 || local === visitor) return null
  return local! > visitor! ? 'local' : 'visitor'
}
