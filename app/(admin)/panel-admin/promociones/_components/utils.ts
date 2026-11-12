'use client'

import { PromoStatus } from '../../../../../lib/admin';

export const planOptions = [
  { code: 'atleta_pro', name: 'Atleta Pro' },
  { code: 'entrenador_pro', name: 'Entrenador Pro' },
  { code: 'pro_completo', name: 'Pro Completo' },
  { code: 'club_pro', name: 'Club Pro' },
  { code: 'club_elite', name: 'Club Élite' },
  { code: 'libre', name: 'Libre' },
  { code: 'team_pro', name: 'Equipo Pro' },
  { code: 'team_elite', name: 'Equipo Élite' },
  { code: 'org_pro', name: 'Organización Pro' },
  { code: 'org_elite', name: 'Organización Élite' },
]

// Fechas en hora de Panamá (UTC-5): inicio a las 00:00 y vencimiento al final del día.
export function startIso(date: string) {
  return `${date}T00:00:00-05:00`
}
export function endIso(date: string) {
  return `${date}T23:59:59-05:00`
}
export const statusTone: Record<PromoStatus, string> = {
  Activo: 'var(--ax-accent-text)',
  Programado: 'var(--ax-text-secondary)',
  Agotado: 'var(--ax-warning-text)',
  Vencido: 'var(--ax-muted)',
  Pausado: 'var(--ax-muted)',
}
