import type { FeedItem } from './athlete-calendar'

// Minutos antes del evento que avisamos: 4 horas en Libre; en Pro se pueden elegir varios.
export const reminderLabels: Record<number, string> = {
  15: '15 minutos antes',
  30: '30 minutos antes',
  60: '1 hora antes',
  240: '4 horas antes',
  1440: '1 día antes',
}

// Choques de cancha y horario (calendario de organización, Pro): eventos en el mismo lugar que se cruzan en el tiempo.
export function findClashes(items: FeedItem[]) {
  const placed = items
    .filter((item) => item.location && item.location.trim())
    .sort((a, b) => a.starts_at.localeCompare(b.starts_at))
  const clashes: Array<{ first: FeedItem; second: FeedItem }> = []
  for (let i = 0; i < placed.length; i++) {
    for (let j = i + 1; j < placed.length; j++) {
      const a = placed[i]
      const b = placed[j]
      if (new Date(b.starts_at) >= new Date(a.ends_at)) break
      if (a.location!.trim().toLowerCase() === b.location!.trim().toLowerCase()) clashes.push({ first: a, second: b })
    }
  }
  return clashes
}
