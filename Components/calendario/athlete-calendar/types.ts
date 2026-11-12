'use client'

export type ManagedTeam = { id: string; name: string; role: string }

// Colores de los filtros de equipo y organización: los mismos de los predefinidos de la cuenta personal.
export type Editor = {
  scope: string
  eventType: string
  typeId: string | null
  id: string | null
  title: string
  description: string
  location: string
  date: string
  start: string
  end: string
  repeat: 'none' | 'weekly' | 'monthly'
  repeatUntil: string
  division: string
  // Destinatario de un evento de equipo: toda la plantilla, una división, el cuerpo técnico o una persona vinculada al equipo.
  audience: 'team' | 'division' | 'staff' | 'person'
  personIds: string[]
  reminders: number[]
}
export type AudienceOption = { user_id: string; name: string }
export type AudienceOptions = {
  divisions: Array<{ id: string; name: string }>
  staff: Array<AudienceOption & { role: string }>
  players: AudienceOption[]
}
export type OrgUsage = { limits: Record<string, number | null>; usage: Record<string, number> }

// Sin organización: calendario del atleta. Con organización: calendario de la cuenta de organización, según su plan.
