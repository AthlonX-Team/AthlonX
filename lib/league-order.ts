import type { LeaguePairing } from './league-pairings'

function shares(left: LeaguePairing, right: LeaguePairing) {
  return [left.localTeamId, left.visitorTeamId].some((id) => id === right.localTeamId || id === right.visitorTeamId)
}

// Ordena los partidos de una fecha en tandas (una cancha por partido). Nadie juega
// dos veces en la misma tanda y, si no se permite, tampoco en tandas seguidas.
// Cuando hace falta para respetar el descanso, una cancha queda libre en esa tanda.
export function orderDate(matches: LeaguePairing[], courts: number, allowBackToBack: boolean) {
  const size = Math.max(1, courts)
  function build(order: LeaguePairing[]) {
    let remaining = [...order]
    const blocks: LeaguePairing[][] = []
    let previous = new Set<string>()
    while (remaining.length && blocks.length < order.length * 2 + 2) {
      // Primero los equipos con más partidos pendientes, para no dejarlos todos al final.
      const load = new Map<string, number>()
      for (const match of remaining) for (const id of [match.localTeamId, match.visitorTeamId]) load.set(id, (load.get(id) || 0) + 1)
      const candidates = remaining
        .map((match, index) => ({ match, index, weight: (load.get(match.localTeamId) || 0) + (load.get(match.visitorTeamId) || 0) }))
        .sort((left, right) => right.weight - left.weight || left.index - right.index)
      const block: LeaguePairing[] = []
      const used = new Set<string>()
      for (const { match } of candidates) {
        if (block.length >= size) break
        const ids = [match.localTeamId, match.visitorTeamId]
        if (ids.some((id) => used.has(id))) continue
        if (!allowBackToBack && ids.some((id) => previous.has(id))) continue
        block.push(match)
        ids.forEach((id) => used.add(id))
      }
      remaining = remaining.filter((match) => !block.includes(match))
      blocks.push(block)
      previous = used
    }
    return blocks
  }
  const cost = (blocks: LeaguePairing[][]) => blocks.length * 100 + blocks.reduce((total, block) => total + size - block.length, 0)
  let best = build(matches)
  for (let attempt = 0; attempt < 80; attempt += 1) {
    const order = [...matches]
    for (let index = order.length - 1; index > 0; index -= 1) {
      const swap = Math.floor(Math.random() * (index + 1))
      ;[order[index], order[swap]] = [order[swap], order[index]]
    }
    const candidate = build(order)
    if (cost(candidate) < cost(best)) best = candidate
  }
  return best
}
