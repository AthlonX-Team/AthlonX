'use client'

import { CreditCard, Link2, ShieldCheck, Shield, SlidersHorizontal, UserCog, Users } from 'lucide-react'
import type { TeamMember } from '../../../lib/mi-perfil/types'
import type { SectionItem } from '../ui'

export const teamSections: SectionItem[] = [
  { id: 'identidad', label: 'Información del equipo', description: 'Datos, escudo y divisiones', icon: Shield },
  { id: 'roles', label: 'Roles', description: 'Entrenadores, staff y administración', icon: Users },
  { id: 'configuracion', label: 'Configuración', description: 'Visibilidad y preferencias', icon: SlidersHorizontal },
  { id: 'suscripcion', label: 'Suscripción', description: 'Plan, precio y vencimiento', icon: CreditCard },
  { id: 'conexiones', label: 'Conexiones', description: 'Google Calendar y avisos', icon: Link2 },
  { id: 'seguridad', label: 'Seguridad', description: 'Contraseña y correo', icon: ShieldCheck },
  { id: 'cuenta', label: 'Cuenta', description: 'Correo, acceso y salida', icon: UserCog },
]

// La visibilidad y las preferencias se guardan al momento; solo la información del equipo entra en modo edición.
export const editableSections = ['identidad']
export const roleLabels: Record<string, string> = { owner: 'Propietario', directivo: 'Directivo', entrenador: 'Entrenador', staff: 'Staff', atleta: 'Atleta' }
export const memberRoleOptions = [
  { value: 'directivo', label: 'Directivo' },
  { value: 'entrenador', label: 'Entrenador' },
  { value: 'staff', label: 'Staff' },
  { value: 'atleta', label: 'Atleta' },
]
export const levelLabels: Record<string, string> = { primera: 'Primera', segunda: 'Segunda', unica: 'Única' }
export const ageLabels: Record<string, string> = { mayores: 'Mayores', 'sub-18': 'Sub-18', 'sub-16': 'Sub-16', 'sub-14': 'Sub-14', 'sub-12': 'Sub-12' }
export const genderLabels: Record<string, string> = { masculino: 'Masculino', femenino: 'Femenino', mixto: 'Mixto' }
export const descriptionCharLimit = 1000
export function memberKey(member: TeamMember) {
  return `${member.userId}|${member.role}|${member.divisionId ?? ''}`
}
