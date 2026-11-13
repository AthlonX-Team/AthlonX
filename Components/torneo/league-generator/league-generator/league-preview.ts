import { orderDate, scheduleBlocks, splitIntoDates, type LeaguePairing, type ScheduleTiming } from '../../../../lib/league'
import type { ScheduleDate } from '../types'
import { addDays } from '../utils'

// Vista previa de las fechas: partidos ordenados por tandas, con horarios y recesos.
export function buildLeaguePreview({
  mode,
  pool,
  perDate,
  cap,
  manualPairings,
  courts,
  allowBackToBack,
  timing,
  firstDate,
  daysBetween,
  custom,
  customDates,
}: {
  mode: 'automatic' | 'manual'
  pool: LeaguePairing[]
  perDate: number
  cap: number
  manualPairings: LeaguePairing[]
  courts: number
  allowBackToBack: boolean
  timing: ScheduleTiming
  firstDate: string
  daysBetween: string
  custom: boolean
  customDates: Record<number, string>
}) {
  const groups: LeaguePairing[][] | null = mode === 'automatic' ? splitIntoDates(pool, perDate, cap) : manualPairings.length ? [manualPairings] : []
  if (!groups) return { dates: [] as ScheduleDate[], issue: 'Con ese máximo por equipo no se pueden armar las fechas. Sube el máximo de partidos por equipo.' }
  const dates: ScheduleDate[] = []
  for (const [index, group] of groups.entries()) {
    const blocks = orderDate(group, courts, allowBackToBack)
    const ordered = blocks.flat()
    const times = scheduleBlocks(
      blocks.map((block) => block.length),
      timing
    )
    dates.push({
      calendarDate: mode === 'automatic' ? (custom && index > 0 ? customDates[index] || addDays(firstDate, index * 7) : addDays(firstDate, index * (Number(daysBetween) || 7))) : firstDate || null,
      stage: 'league',
      recesses: times.recesses,
      matches: ordered.map((pairing, position) => ({ ...pairing, ...times.slots[position] })),
    })
  }
  return { dates, issue: '' }
}

// Horarios de la liga: hora de inicio, duraciones, intervalo, canchas y recesos válidos.
export function buildTiming({
  firstTime,
  settings,
  recesses,
}: {
  firstTime: string
  settings: { halfMinutes: number; halftimeMinutes: number; intervalMinutes: number; courts: number }
  recesses: { id: number; afterBlock: string; minutes: string }[]
}): ScheduleTiming {
  return {
    firstTime,
    halfMinutes: settings.halfMinutes,
    halftimeMinutes: settings.halftimeMinutes,
    intervalMinutes: settings.intervalMinutes,
    courts: settings.courts,
    recesses: recesses.filter((recess) => Number(recess.afterBlock) > 0 && Number(recess.minutes) > 0).map((recess) => ({ afterBlock: Number(recess.afterBlock), minutes: Number(recess.minutes) })),
  }
}
