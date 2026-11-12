'use client'

import { FixtureRecess, ManualPairing } from './types';

export const statusNames: Record<string, string> = { draft: 'Borrador', published: 'Publicado', in_progress: 'En curso', finished: 'Finalizado' }
export const statusOptions = Object.entries(statusNames).map(([value, label]) => ({ value, label }))
export const defaultDivisionOptions = [
  'Primera división',
  'Segunda división',
  'Tercera división',
  'Femenina',
]

export function shuffle<T>(items: T[]) {
  const result = [...items]
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1))
    ;[result[index], result[swapIndex]] = [result[swapIndex], result[index]]
  }
  return result
}

// Calcula el horario de cada partido respetando el intervalo configurado.
export function addMinutesToTime(time: string, minutes: number) {
  const [hours, initialMinutes] = time.split(':').map(Number)
  const totalMinutes = hours * 60 + initialMinutes + minutes
  const normalizedMinutes = ((totalMinutes % 1440) + 1440) % 1440
  const nextHours = Math.floor(normalizedMinutes / 60)
  const nextMinutes = normalizedMinutes % 60
  return `${String(nextHours).padStart(2, '0')}:${String(nextMinutes).padStart(2, '0')}:00`
}

export function buildRoundRobinRounds(teamIds: string[]) {
  const rotation: (string | null)[] = shuffle(teamIds)
  if (rotation.length % 2 === 1) rotation.push(null)
  const rounds: { localTeamId: string; visitorTeamId: string }[][] = []

  for (let round = 0; round < rotation.length - 1; round += 1) {
    const pairings: { localTeamId: string; visitorTeamId: string }[] = []
    for (let index = 0; index < rotation.length / 2; index += 1) {
      const first = rotation[index]
      const second = rotation[rotation.length - 1 - index]
      if (first && second) pairings.push(Math.random() < 0.5 ? { localTeamId: first, visitorTeamId: second } : { localTeamId: second, visitorTeamId: first })
    }
    rounds.push(shuffle(pairings))
    const last = rotation.pop()
    if (last !== undefined) rotation.splice(1, 0, last)
  }

  return shuffle(rounds)
}

// Genera calendarios de fútbol sin repetir rivales entre las fechas.
export function buildFootballDivisionSchedule(divisionId: string, teamIds: string[], matchesPerTeam: number, dateCount: number) {
  const dates: ManualPairing[][] = Array.from({ length: dateCount }, () => [])
  if (matchesPerTeam === 0) return dates

  // Genera cada ronda una sola vez para evitar rivales repetidos entre fechas.
  const rounds = buildRoundRobinRounds(teamIds).slice(0, matchesPerTeam * dateCount)
  rounds.forEach((round, roundIndex) => {
    const dateIndex = roundIndex % dateCount
    dates[dateIndex].push(...round.map((pairing) => ({ divisionId, ...pairing })))
  })
  return dates
}

// Conserva la distribución histórica utilizada por los torneos de rugby.
export function buildRugbyDivisionSchedule(divisionId: string, teamIds: string[], matchesPerTeam: number, dateCount: number) {
  const dates: ManualPairing[][] = Array.from({ length: dateCount }, () => [])
  if (matchesPerTeam === 0) return dates

  if (teamIds.length % 2 === 0) {
    for (let dateIndex = 0; dateIndex < dateCount; dateIndex += 1) {
      const rounds = buildRoundRobinRounds(teamIds).slice(0, matchesPerTeam)
      dates[dateIndex].push(...rounds.flat().map((pairing) => ({ divisionId, ...pairing })))
    }
    return dates
  }

  for (let dateIndex = 0; dateIndex < dateCount; dateIndex += 1) {
    const orderedTeams = shuffle(teamIds)
    const edges = new Map<string, { localTeamId: string; visitorTeamId: string }>()
    for (let offset = 1; offset <= matchesPerTeam / 2; offset += 1) {
      for (let index = 0; index < orderedTeams.length; index += 1) {
        const opponentIndex = (index + offset) % orderedTeams.length
        const ids = [orderedTeams[index], orderedTeams[opponentIndex]].sort()
        edges.set(ids.join(':'), Math.random() < 0.5
          ? { localTeamId: ids[0], visitorTeamId: ids[1] }
          : { localTeamId: ids[1], visitorTeamId: ids[0] })
      }
    }
    dates[dateIndex].push(
      ...shuffle(Array.from(edges.values())).map((edge) => ({ divisionId, ...edge })),
    )
  }
  return dates
}

export function sameTeam(left: ManualPairing, right: ManualPairing) {
  return left.localTeamId === right.localTeamId
    || left.localTeamId === right.visitorTeamId
    || left.visitorTeamId === right.localTeamId
    || left.visitorTeamId === right.visitorTeamId
}

export function orderMatchesWithRest(matches: ManualPairing[]) {
  if (matches.length < 2) return matches
  const maxNodes = Math.min(250000, Math.max(10000, matches.length * matches.length * 100))

  for (let attempt = 0; attempt < 12; attempt += 1) {
    let visitedNodes = 0
    const shuffledMatches = shuffle(matches)

    function search(sequence: ManualPairing[], remaining: ManualPairing[]): ManualPairing[] | null {
      if (!remaining.length) return sequence
      visitedNodes += 1
      if (visitedNodes > maxNodes) return null
      const previous = sequence.at(-1)
      const candidates = shuffle(remaining).filter((candidate) => !previous || !sameTeam(previous, candidate))
      candidates.sort((left, right) => {
        const leftDivisionPenalty = previous && left.divisionId === previous.divisionId ? 1 : 0
        const rightDivisionPenalty = previous && right.divisionId === previous.divisionId ? 1 : 0
        if (leftDivisionPenalty !== rightDivisionPenalty) return leftDivisionPenalty - rightDivisionPenalty
        const leftOptions = remaining.filter((item) => item !== left && !sameTeam(left, item)).length
        const rightOptions = remaining.filter((item) => item !== right && !sameTeam(right, item)).length
        return leftOptions - rightOptions
      })
      for (const candidate of candidates) {
        const nextRemaining = remaining.filter((item) => item !== candidate)
        const result = search([...sequence, candidate], nextRemaining)
        if (result) return result
      }
      return null
    }

    const result = search([], shuffledMatches)
    if (result) return result
  }
  return null
}

export function orderDivisionSchedules(schedules: ManualPairing[][][], dateCount: number) {
  const orderedDates: ManualPairing[][] = []
  for (let dateIndex = 0; dateIndex < dateCount; dateIndex += 1) {
    const matchesForDate = schedules.flatMap((schedule) => schedule[dateIndex] ?? [])
    const orderedMatches = orderMatchesWithRest(matchesForDate)
    if (!orderedMatches) return null
    orderedDates.push(orderedMatches)
  }
  return orderedDates
}

export function addWeeksToDate(date: string | null, weeks: number) {
  if (!date) return null
  const value = new Date(`${date}T00:00:00Z`)
  value.setUTCDate(value.getUTCDate() + (weeks * 7))
  return value.toISOString().slice(0, 10)
}

export function normalizeFixtureRecesses(value: unknown, key: string): FixtureRecess[] {
  if (!Array.isArray(value) || !value.length) return [{ id: `${key}-recess-1`, time: null }]
  return value.map((item, index) => {
    const row = item as { id?: unknown; time?: unknown; label?: unknown }
    return {
      id: typeof row.id === 'string' && row.id ? row.id : `${key}-recess-${index + 1}`,
      time: typeof row.time === 'string' && row.time ? row.time : null,
      label: typeof row.label === 'string' ? row.label : null,
    }
  })
}
