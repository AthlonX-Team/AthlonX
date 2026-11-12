'use client'

import { FixtureRecess, ManualPairing } from '../types';
import { sameTeam, shuffle } from './schedule-builders';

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
