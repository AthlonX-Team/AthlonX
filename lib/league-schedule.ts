// Horarios por tanda, con recesos y canchas.

export type ScheduleTiming = {
  firstTime: string
  halfMinutes: number
  halftimeMinutes: number
  intervalMinutes: number
  courts: number
  // Recesos después de la tanda indicada (1 = después de la primera tanda).
  recesses: { afterBlock: number; minutes: number }[]
}

function toMinutes(time: string) {
  const [hours, minutes] = time.split(':').map(Number)
  return hours * 60 + minutes
}

export function formatClock(total: number) {
  const value = ((total % 1440) + 1440) % 1440
  return `${String(Math.floor(value / 60)).padStart(2, '0')}:${String(value % 60).padStart(2, '0')}`
}

// Horarios por tanda. Entre partidos se suma el intervalo; después de un receso
// el siguiente partido empieza al terminar el receso, sin intervalo adicional.
// Recibe cuántos partidos hay en cada tanda (una tanda vacía es un descanso).
export function scheduleBlocks(blockSizes: number[], timing: ScheduleTiming) {
  const duration = timing.halfMinutes * 2 + timing.halftimeMinutes
  const slots: { time: string; court: number; block: number }[] = []
  const recesses: { time: string; minutes: number }[] = []
  let start = toMinutes(timing.firstTime)
  blockSizes.forEach((count, block) => {
    for (let court = 0; court < count; court += 1) slots.push({ time: formatClock(start), court: court + 1, block })
    const end = start + duration
    const recess = timing.recesses.find((item) => item.afterBlock === block + 1)
    if (recess && block < blockSizes.length - 1) {
      recesses.push({ time: formatClock(end), minutes: recess.minutes })
      start = end + recess.minutes
    } else start = end + timing.intervalMinutes
  })
  return { slots, recesses, endsAt: formatClock(start - timing.intervalMinutes) }
}

export function scheduleTimes(matchCount: number, timing: ScheduleTiming) {
  const courts = Math.max(1, timing.courts)
  const sizes = Array.from({ length: Math.ceil(matchCount / courts) }, (_, block) => Math.min(courts, matchCount - block * courts))
  return scheduleBlocks(sizes, timing)
}
