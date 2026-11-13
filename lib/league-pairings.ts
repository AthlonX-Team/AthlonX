// Pares, formatos y fechas de liga: el método del círculo y el reparto de partidos.

export const leagueFormats = {
  round_robin: 'Todos contra todos',
  league_playoffs: 'Liga + Fase final',
} as const
export type LeagueFormat = keyof typeof leagueFormats

export function isLeagueFormat(value?: string | null): value is LeagueFormat {
  return value === 'round_robin' || value === 'league_playoffs'
}

export type LeaguePairing = { divisionId: string; localTeamId: string; visitorTeamId: string }
export type LeagueDivision = { id: string; teamIds: string[] }

export function pairKey(left: string, right: string) {
  return [left, right].sort().join(':')
}

// Método del círculo: cada ronda enfrenta a todos los equipos una vez.
// En la vuelta par se invierten local y visitante.
export function roundRobinRounds(divisionId: string, teamIds: string[], legs = 1) {
  const rotation: (string | null)[] = [...teamIds]
  if (rotation.length < 2) return [] as LeaguePairing[][]
  if (rotation.length % 2 === 1) rotation.push(null)
  const base: LeaguePairing[][] = []
  for (let round = 0; round < rotation.length - 1; round += 1) {
    const pairings: LeaguePairing[] = []
    for (let index = 0; index < rotation.length / 2; index += 1) {
      const first = rotation[index]
      const second = rotation[rotation.length - 1 - index]
      if (!first || !second) continue
      // Alterna la localía para que nadie sea siempre local.
      const flip = (round + index) % 2 === 1
      pairings.push(flip ? { divisionId, localTeamId: second, visitorTeamId: first } : { divisionId, localTeamId: first, visitorTeamId: second })
    }
    base.push(pairings)
    const last = rotation.pop()
    if (last !== undefined) rotation.splice(1, 0, last)
  }
  const rounds: LeaguePairing[][] = []
  for (let leg = 0; leg < legs; leg += 1) {
    for (const round of base) rounds.push(leg % 2 === 0 ? round : round.map((pairing) => ({ ...pairing, localTeamId: pairing.visitorTeamId, visitorTeamId: pairing.localTeamId })))
  }
  return rounds
}

// Lista ordenada de partidos pendientes: ronda por ronda, intercalando divisiones
// y descontando los enfrentamientos que ya se jugaron o programaron.
export function leaguePool(divisions: LeagueDivision[], legs: number, existing: LeaguePairing[] = []) {
  const used = new Map<string, number>()
  for (const pairing of existing) {
    const key = `${pairing.divisionId}|${pairKey(pairing.localTeamId, pairing.visitorTeamId)}`
    used.set(key, (used.get(key) || 0) + 1)
  }
  const perDivision = divisions.map((division) => roundRobinRounds(division.id, division.teamIds, legs))
  const longest = Math.max(0, ...perDivision.map((rounds) => rounds.length))
  const pool: LeaguePairing[] = []
  for (let round = 0; round < longest; round += 1) {
    for (const rounds of perDivision) {
      for (const pairing of rounds[round] || []) {
        const key = `${pairing.divisionId}|${pairKey(pairing.localTeamId, pairing.visitorTeamId)}`
        const pending = used.get(key) || 0
        if (pending > 0) {
          used.set(key, pending - 1)
          continue
        }
        pool.push(pairing)
      }
    }
  }
  return pool
}

// Reparte los partidos en fechas con la misma cantidad (o lo más pareja posible),
// sin pasar el máximo de partidos por equipo en un día.
export function splitIntoDates(pool: LeaguePairing[], matchesPerDate: number, maxPerTeam: number) {
  if (matchesPerDate < 1 || maxPerTeam < 1) return null
  const dates: LeaguePairing[][] = []
  let remaining = [...pool]
  while (remaining.length) {
    const datesLeft = Math.ceil(remaining.length / matchesPerDate)
    const target = Math.ceil(remaining.length / datesLeft)
    const counts = new Map<string, number>()
    const picked: LeaguePairing[] = []
    const rest = [...remaining]
    // En cada paso toma el partido de los equipos que menos han jugado en la fecha;
    // a igualdad, el que va antes en el orden de rondas.
    while (picked.length < target) {
      let best = -1
      let bestLoad = Infinity
      rest.forEach((pairing, index) => {
        const local = counts.get(pairing.localTeamId) || 0
        const visitor = counts.get(pairing.visitorTeamId) || 0
        if (local >= maxPerTeam || visitor >= maxPerTeam) return
        if (local + visitor < bestLoad) {
          bestLoad = local + visitor
          best = index
        }
      })
      if (best < 0) break
      const [pairing] = rest.splice(best, 1)
      picked.push(pairing)
      counts.set(pairing.localTeamId, (counts.get(pairing.localTeamId) || 0) + 1)
      counts.set(pairing.visitorTeamId, (counts.get(pairing.visitorTeamId) || 0) + 1)
    }
    if (!picked.length) return null
    dates.push(picked)
    remaining = rest
  }
  return dates
}
