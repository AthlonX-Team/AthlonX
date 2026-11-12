'use client'

export type TeamUsage = {
  plan: string
  code: string
  limits: Record<string, number | null>
  flags: Record<string, boolean>
  usage: Record<string, number>
  season: { starts_on: string; ends_on: string }
}
export type ActiveTeam = {
  status: 'cargando' | 'sin-equipo' | 'listo'
  team: { id: string; name: string; role: string } | null
  usage: TeamUsage | null
  reload: () => Promise<void>
}
