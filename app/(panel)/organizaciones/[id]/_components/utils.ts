'use client'

import { FaFacebook, FaInstagram, FaLinkedin, FaTiktok, FaWhatsapp, FaXTwitter, FaYoutube } from 'react-icons/fa6'
import { SocialIcon, Tournament, TournamentFilter } from './types'

export const organizationTypes: Record<string, string> = {
  organizacion_deportiva: 'Organización deportiva',
  comite_olimpico: 'Comité olímpico',
  institucion_gubernamental: 'Institución gubernamental',
  federacion: 'Federación',
  union: 'Unión',
  liga: 'Liga',
  otro: 'Organización',
}
export const relationshipNames: Record<string, string> = { supervisa: 'Supervisa', reconoce: 'Reconoce', afiliada_a: 'Afiliada a', avala: 'Avala', coordina: 'Coordina' }
export const socialNetworks: { key: string; label: string; Icon: SocialIcon }[] = [
  { key: 'instagram', label: 'Instagram', Icon: FaInstagram },
  { key: 'facebook', label: 'Facebook', Icon: FaFacebook },
  { key: 'x', label: 'X (Twitter)', Icon: FaXTwitter },
  { key: 'tiktok', label: 'TikTok', Icon: FaTiktok },
  { key: 'youtube', label: 'YouTube', Icon: FaYoutube },
  { key: 'linkedin', label: 'LinkedIn', Icon: FaLinkedin },
  { key: 'whatsapp', label: 'WhatsApp', Icon: FaWhatsapp },
]
export const statusNames: Record<string, string> = { in_progress: 'En curso', finished: 'Finalizado' }
export const participationNames: Record<Tournament['participation_type'], string> = {
  created: 'Creado por la organización',
  participated: 'Participó con sus equipos',
  created_and_participated: 'Creado y disputado',
}
export const filterLabels: Record<TournamentFilter, string> = { all: 'Todos', created: 'Creados', participated: 'Participó' }
export function monthYear(value: string) {
  const date = new Date(`${value}T00:00:00`)
  const month = date.toLocaleDateString('es-PA', { month: 'long' })
  return `${month.charAt(0).toUpperCase()}${month.slice(1)} ${date.getFullYear()}`
}
export function formatDateRange(start: string | null, end: string | null) {
  if (!start && !end) return 'Fecha pendiente'
  if (start && end && monthYear(start) !== monthYear(end)) return `${monthYear(start)} — ${monthYear(end)}`
  return monthYear((start ?? end) as string)
}
export function pickRandom<T>(items: T[]): T | undefined {
  return items.length ? items[Math.floor(Math.random() * items.length)] : undefined
}
export function shuffle<T>(items: T[]): T[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    const current = copy[i]
    copy[i] = copy[j]
    copy[j] = current
  }
  return copy
}
export function externalUrl(value: string) {
  return /^https?:\/\//i.test(value) ? value : `https://${value}`
}
