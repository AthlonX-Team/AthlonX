'use client'

export function addDays(date: string, days: number) {
  if (!date) return null
  const value = new Date(`${date}T00:00:00Z`)
  value.setUTCDate(value.getUTCDate() + days)
  return value.toISOString().slice(0, 10)
}
export function dateLabel(date: string | null) {
  return date ? new Date(`${date}T00:00:00`).toLocaleDateString('es-PA', { weekday: 'short', day: 'numeric', month: 'short' }) : 'Sin día'
}
