'use client'

import { CalendarPlus, Dumbbell, Megaphone, Trophy, Zap } from 'lucide-react'
import { EventOption } from './types'

export const eventOptions: EventOption[] = [
  { id: 'torneo', title: 'Torneo', description: 'Competencia oficial con equipos registrados en AthlonX.', icon: Trophy, enabled: true },
  { id: 'torneo-rapido', title: 'Torneo rápido', description: 'No oficial: admite equipos registrados y temporales.', icon: Zap, enabled: true },
  { id: 'jornada', title: 'Jornada', description: 'Varias actividades deportivas en un mismo día.', icon: CalendarPlus, enabled: false },
  { id: 'entrenamiento', title: 'Entrenamiento', description: 'Sesión para tus equipos vinculados.', icon: Dumbbell, enabled: false },
  { id: 'convocatoria', title: 'Convocatoria', description: 'Anuncio institucional para tus equipos.', icon: Megaphone, enabled: false },
]
export function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}
