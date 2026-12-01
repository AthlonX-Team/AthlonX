'use client'

import { Building2, CreditCard, Link2, ShieldCheck, SlidersHorizontal, UserCog, Users } from 'lucide-react'
import type { SectionItem } from '../ui'

export const organizationSections: SectionItem[] = [
  { id: 'identidad', label: 'Información general', description: 'Datos, logotipo y disciplinas', icon: Building2 },
  { id: 'equipos', label: 'Equipos y roles', description: 'Equipos afiliados y administración', icon: Users },
  { id: 'configuracion', label: 'Configuración', description: 'Visibilidad, torneos y preferencias', icon: SlidersHorizontal },
  { id: 'suscripcion', label: 'Suscripción', description: 'Plan, precio y vencimiento', icon: CreditCard },
  { id: 'conexiones', label: 'Conexiones', description: 'Google Calendar y avisos', icon: Link2 },
  { id: 'seguridad', label: 'Seguridad', description: 'Contraseña y correo', icon: ShieldCheck },
  { id: 'cuenta', label: 'Cuenta', description: 'Correo, acceso y salida', icon: UserCog },
]

// La visibilidad y las preferencias se guardan al momento; solo la información general entra en modo edición.
export const editableSections = ['identidad']
export const descriptionCharLimit = 1000
export const organizationTypes = [
  ['organizacion_deportiva', 'Organización deportiva'],
  ['comite_olimpico', 'Comité olímpico'],
  ['institucion_gubernamental', 'Institución gubernamental'],
  ['federacion', 'Federación'],
  ['union', 'Unión'],
  ['liga', 'Liga'],
  ['otro', 'Otro'],
] as const
export const typeLabel = (type: string) => organizationTypes.find(([value]) => value === type)?.[1] ?? type
export const roleLabel = (role: string) => (role === 'owner' ? 'Propietario' : 'Directivo')
export const socialNetworks = [
  { key: 'instagram', label: 'Instagram' },
  { key: 'facebook', label: 'Facebook' },
  { key: 'x', label: 'X (Twitter)' },
  { key: 'tiktok', label: 'TikTok' },
  { key: 'youtube', label: 'YouTube' },
  { key: 'linkedin', label: 'LinkedIn' },
]
export function cleanSocialLinks(links: Record<string, string>) {
  return Object.fromEntries(
    Object.entries(links)
      .map(([key, value]) => [key, value.trim()] as const)
      .filter(([, value]) => Boolean(value))
  )
}
