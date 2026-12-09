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

// Formatos del fútbol 5 vs 5 y 8 vs 8: llave directa, o liga de un grupo (fase de grupos) con o sin fase final.
export const footballFormats = [
  { value: 'knockout', label: 'Eliminación directa' },
  { value: 'league_playoffs', label: 'Liga + fase final' },
  { value: 'round_robin', label: 'Liga, todos contra todos' },
] as const

export type FootballFormat = (typeof footballFormats)[number]['value']

export function isFootballFormat(value?: string | null): value is FootballFormat {
  return footballFormats.some((format) => format.value === value)
}

// Equipos que pasan de la liga a la fase final, con sus cruces según la tabla.
export const footballPlayoffOptions = [
  { value: '2', label: 'Final directa (2)' },
  { value: '4', label: 'Semifinales y final (4)' },
  { value: '8', label: 'Cuartos, semis y final (8)' },
]

export function footballPlayoffSummary(teams: number) {
  if (teams === 8) return 'cuartos (1.º vs 8.º, 2.º vs 7.º, 3.º vs 6.º, 4.º vs 5.º), semifinales y final'
  if (teams === 4) return 'semifinales (1.º vs 4.º y 2.º vs 3.º) y final'
  return 'final entre el 1.º y el 2.º'
}

// Un partido decisivo no puede terminar empatado: los de la llave directa y los de la fase final de una liga.
// En la fase de liga el empate cuenta como tal (sin tiempo extra ni penales).
export function isFootballDecisiveMatch(format?: string | null, stage?: string | null) {
  return (format || 'knockout') === 'knockout' || ['quarterfinal', 'semifinal', 'final'].includes(stage || '')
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
