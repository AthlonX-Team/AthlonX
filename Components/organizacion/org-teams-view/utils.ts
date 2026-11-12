'use client'

import { OrgTeam } from './types';

export const groups: Array<{ id: OrgTeam['team_group']; title: string; chip: string; tone: 'accent' | 'blue' | 'violet'; description?: string; empty: string }> = [
  { id: 'propio', title: 'Equipos propios', chip: 'Propio', tone: 'accent', empty: 'Todavía no has creado equipos propios.' },
  { id: 'afiliado', title: 'Afiliados directamente', chip: 'Afiliado', tone: 'blue', empty: 'Ningún equipo se ha afiliado directamente.' },
  { id: 'vinculado', title: 'De organizaciones vinculadas', chip: 'Vinculado', tone: 'violet', description: 'Equipos afiliados a una organización que a su vez está vinculada a la tuya.', empty: 'Las organizaciones vinculadas no tienen equipos todavía.' },
]

// Equipos de la cuenta de organización (diseño de Figma: Org · Free/Pro/Élite · Equipos).
