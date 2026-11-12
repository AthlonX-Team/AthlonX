'use client'

export const RESPUESTAS: Array<{ valor: string; etiqueta: string }> = [
  { valor: 'voy', etiqueta: 'Voy' },
  { valor: 'tal_vez', etiqueta: 'Tal vez' },
  { valor: 'no_voy', etiqueta: 'No voy' },
]
export function cuando(iso: string) {
  const fecha = new Date(iso)
  const hoy = new Date()
  const dias = Math.round((fecha.getTime() - hoy.setHours(0, 0, 0, 0)) / 86400000)
  const hora = fecha.toLocaleTimeString('es-PA', { hour: 'numeric', minute: '2-digit' })
  if (dias === 0) return `Hoy · ${hora}`
  if (dias === 1) return `Mañana · ${hora}`
  if (dias === -1) return `Ayer · ${hora}`
  return `${fecha.toLocaleDateString('es-PA', { weekday: 'short', day: 'numeric', month: 'short' })} · ${hora}`
}
