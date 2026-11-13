'use client'

export const groups: Array<{ id: OrgTeam['team_group']; title: string; chip: string; tone: 'accent' | 'blue' | 'violet'; description?: string; empty: string }> = [
  { id: 'propio', title: 'Equipos propios', chip: 'Propio', tone: 'accent', empty: 'Todavía no has creado equipos propios.' },
  { id: 'afiliado', title: 'Afiliados directamente', chip: 'Afiliado', tone: 'blue', empty: 'Ningún equipo se ha afiliado directamente.' },
  {
    id: 'vinculado',
    title: 'De organizaciones vinculadas',
    chip: 'Vinculado',
    tone: 'violet',
    description: 'Equipos afiliados a una organización que a su vez está vinculada a la tuya.',
    empty: 'Las organizaciones vinculadas no tienen equipos todavía.',
  },
]

// Equipos de la cuenta de organización (diseño de Figma: Org · Free/Pro/Élite · Equipos).

export type OrgTeam = {
  team_id: string
  team_name: string
  discipline: string | null
  athlonx_code: string | null
  owner_name: string
  team_group: 'propio' | 'afiliado' | 'vinculado'
  via_organization: string | null
  members: number
}
export type Attendance = { team_id: string; team_name: string; confirmed: number; responses: number; percent: number }
