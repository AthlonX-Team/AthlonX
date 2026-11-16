'use client'

import { CreditCard, Link2, Moon, ShieldCheck, SlidersHorizontal, Sun, UserCog, UserRound, Users } from 'lucide-react'
import { supabase } from '../../../lib/supabase'
import type { Theme, Visibility } from '../../../lib/mi-perfil/types'
import type { SectionItem } from '../ui'

export const personaSections: SectionItem[] = [
  { id: 'identidad', label: 'Información personal', description: 'Datos, contacto y foto', icon: UserRound },
  { id: 'participacion', label: 'Equipo y roles', description: 'Equipos y cargos', icon: Users },
  { id: 'configuracion', label: 'Configuración', description: 'Privacidad y preferencias', icon: SlidersHorizontal },
  { id: 'suscripcion', label: 'Suscripción', description: 'Plan, precio y vencimiento', icon: CreditCard },
  { id: 'conexiones', label: 'Conexiones', description: 'Google, Outlook y avisos', icon: Link2 },
  { id: 'seguridad', label: 'Seguridad', description: 'Contraseña y correo', icon: ShieldCheck },
  { id: 'cuenta', label: 'Cuenta', description: 'Correo, acceso y salida', icon: UserCog },
]

// Configuración se guarda al momento, así que solo estas secciones entran en modo edición.
export const editableSections = ['identidad', 'participacion']
export const roleLabels: Record<string, string> = { atleta: 'Atleta', entrenador: 'Entrenador', directivo: 'Directivo', staff: 'Staff' }
export const bloodTypes = ['', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']
export const visibilityOptions: Array<{ value: Visibility; label: string }> = [
  { value: 'owner', label: 'Solo yo' },
  { value: 'public', label: 'Público' },
]
export const themeOptions: Array<{ value: Theme; label: string; icon: typeof Sun }> = [
  { value: 'oscuro', label: 'Oscuro', icon: Moon },
  { value: 'claro', label: 'Claro', icon: Sun },
]
export function ageFrom(birthDate: string | null) {
  if (!birthDate) return null
  const birth = new Date(`${birthDate}T00:00:00`)
  if (Number.isNaN(birth.getTime())) return null
  const now = new Date()
  let age = now.getFullYear() - birth.getFullYear()
  if (now.getMonth() < birth.getMonth() || (now.getMonth() === birth.getMonth() && now.getDate() < birth.getDate())) age -= 1
  return age
}

// Guarda tema y avisos en account_preferences (aplica a todas las cuentas del usuario).
export async function savePreferences(theme: Theme, noticesEnabled: boolean): Promise<string> {
  if (!supabase) return 'Supabase no está configurado.'
  const { data } = await supabase.auth.getUser()
  if (!data.user) return 'Inicia sesión para guardar tus preferencias.'
  const { error } = await supabase
    .from('account_preferences')
    .upsert({ user_id: data.user.id, theme, notices_enabled: noticesEnabled, updated_at: new Date().toISOString() }, { onConflict: 'user_id' })
  return error?.message ?? ''
}
