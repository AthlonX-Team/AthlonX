'use client'

import { Activity, BarChart3, Bell, Building2, CalendarDays, Dumbbell, MapIcon, Megaphone, Search, Shield, Trophy, Users, Wallet } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

export const calendarNotice = 'El calendario llegará próximamente.'
export const teamNavigation: NavigationItem[] = [
  { label: 'Búsqueda', icon: Search, href: '/busqueda' },
  { label: 'Notificaciones', icon: Bell, href: '/notificaciones' },
  { label: 'Mi equipo', icon: Shield, href: '/equipo' },
  { label: 'Calendario', icon: CalendarDays, href: '/calendario' },
  { label: 'Torneos', icon: Trophy, href: '/eventos' },
  { label: 'Estadísticas', icon: BarChart3, href: '/estadisticas' },
  { label: 'Finanzas', icon: Wallet, href: '/finanzas' },
]
export const trainerNavigation: NavigationItem[] = [
  { label: 'Búsqueda', icon: Search, href: '/busqueda' },
  { label: 'Notificaciones', icon: Bell, href: '/notificaciones' },
  { label: 'Mi equipo', icon: Shield, href: '/entrenador' },
  { label: 'Calendario', icon: CalendarDays, href: '/calendario' },
  { label: 'Entrenamientos', icon: Dumbbell, href: '/entrenamientos' },
  { label: 'Torneos', icon: Trophy, href: '/eventos' },
  { label: 'Estadísticas', icon: BarChart3, href: '/estadisticas' },
  { label: 'Carga y salud', icon: Activity, href: '/carga-salud' },
  { label: 'Formaciones', icon: MapIcon, href: '/formaciones' },
  { label: 'Anuncios', icon: Megaphone, href: '/anuncios' },
]
export const staffNavigation: NavigationItem[] = [
  { label: 'Búsqueda', icon: Search, href: '/busqueda' },
  { label: 'Notificaciones', icon: Bell, href: '/notificaciones' },
  { label: 'Calendario', icon: CalendarDays, href: '/calendario' },
]
export const personNavigation: NavigationItem[] = [
  { label: 'Búsqueda', icon: Search, href: '/busqueda' },
  { label: 'Notificaciones', icon: Bell, href: '/notificaciones' },
  { label: 'Calendario', icon: CalendarDays, href: '/calendario' },
]
export const athleteNavigation: NavigationItem[] = [
  { label: 'Búsqueda', icon: Search, href: '/busqueda' },
  { label: 'Notificaciones', icon: Bell, href: '/notificaciones' },
  { label: 'Mi equipo', icon: Shield, href: '/atleta' },
  { label: 'Calendario', icon: CalendarDays, href: '/calendario' },
  { label: 'Entrenamientos', icon: Dumbbell, href: '/entrenamientos' },
  { label: 'Torneos', icon: Trophy, href: '/eventos' },
  { label: 'Estadísticas', icon: BarChart3, href: '/estadisticas' },
  { label: 'Carga y salud', icon: Activity, href: '/carga-salud' },
]
export const organizationNavigation: NavigationItem[] = [
  { label: 'Búsqueda', icon: Search, href: '/busqueda' },
  { label: 'Notificaciones', icon: Bell, href: '/notificaciones' },
  { label: 'Organización', icon: Building2, href: '/organizaciones' },
  { label: 'Calendario', icon: CalendarDays, href: '/calendario' },
  { label: 'Torneos', icon: Trophy, href: '/eventos' },
  { label: 'Equipos', icon: Users, href: '/equipos' },
  { label: 'Participantes', icon: Shield, href: '/participantes' },
]

// Cuenta de persona: una sola vista. El menú junta las secciones de todos sus roles, sin repetirlas.
// Mi equipo abre la vista del primer rol con equipo; dentro, las pestañas cambian entre atleta, entrenador, directivo y staff.
export const teamRolePaths = ['/entrenador', '/directivo', '/staff', '/atleta']
// Sin rol todavía: se ven todas las secciones; el contenido pide elegir un rol (RoleGate).
export const allPersonaRoles = ['atleta', 'entrenador', 'staff', 'directivo']
export function personaNavigation(accountRoles: string[]): NavigationItem[] {
  // Cada rol suma sus secciones; si una sección ya está, no se repite. Más roles, más secciones.
  const roles = accountRoles.length ? accountRoles : allPersonaRoles
  const has = (role: string) => roles.includes(role)
  const teamHref = has('entrenador') ? '/entrenador' : has('directivo') ? '/directivo' : has('staff') ? '/staff' : '/atleta'
  const items: NavigationItem[] = [
    { label: 'Búsqueda', icon: Search, href: '/busqueda' },
    { label: 'Notificaciones', icon: Bell, href: '/notificaciones' },
    { label: 'Mi equipo', icon: Shield, href: teamHref, match: teamRolePaths },
    { label: 'Calendario', icon: CalendarDays, href: '/calendario' },
    { label: 'Torneos', icon: Trophy, href: '/eventos' },
    { label: 'Estadísticas', icon: BarChart3, href: '/estadisticas' },
  ]
  if (has('atleta') || has('entrenador')) items.push({ label: 'Entrenamientos', icon: Dumbbell, href: '/entrenamientos' })
  if (has('atleta') || has('entrenador') || has('staff')) items.push({ label: 'Carga y salud', icon: Activity, href: '/carga-salud' })
  if (has('entrenador')) items.push({ label: 'Formaciones', icon: MapIcon, href: '/formaciones' }, { label: 'Anuncios', icon: Megaphone, href: '/anuncios' })
  if (has('directivo')) items.push({ label: 'Participantes', icon: Shield, href: '/participantes' })
  // Sin repetir rutas (por si una sección viene de dos roles).
  return items.filter((item, index, all) => all.findIndex((other) => other.href === item.href) === index)
}

export type NavigationItem = { label: string; icon: LucideIcon; href?: string; disabled?: boolean; notice?: string; match?: string[] }

// Secciones ocultas por ahora: su código sigue, y sus rutas redirigen a /busqueda (next.config.mjs).
export const hiddenNavigationHrefs = ['/formaciones', '/anuncios']
export function visibleNavigation(items: NavigationItem[]): NavigationItem[] {
  return items.filter((item) => !hiddenNavigationHrefs.includes(item.href ?? ''))
}
