import { Megaphone } from 'lucide-react'
import type { AccountContext } from '../../../lib/account-contexts/types'
import type { NavigationItem } from '../utils'
import { athleteNavigation, organizationNavigation, personNavigation, personaNavigation, staffNavigation, teamNavigation, trainerNavigation } from '../utils'

export const updatesItem: NavigationItem = { label: 'Actualizaciones', icon: Megaphone, href: '/actualizaciones' }

// Todas las secciones posibles: sirve para reconstruir el menú guardado en la caché.
export const knownNavigation: NavigationItem[] = [
  ...personaNavigation(['atleta', 'entrenador', 'staff', 'directivo']),
  ...personNavigation,
  ...athleteNavigation,
  ...trainerNavigation,
  ...staffNavigation,
  ...teamNavigation,
  ...organizationNavigation,
  updatesItem,
]

// Elige el menú según la cuenta y el contexto activo. Persona: vista personal con todos sus roles.
export function pickBaseNavigation({
  navReady,
  accountType,
  activeContext,
  isTrainer,
  isStaff,
  personRoles,
}: {
  navReady: boolean
  accountType: string
  activeContext: AccountContext | undefined
  isTrainer: boolean
  isStaff: boolean
  personRoles: string[]
}): NavigationItem[] {
  const type = activeContext?.contextType
  const role = activeContext?.role
  if (navReady && accountType !== 'equipo' && accountType !== 'organizacion') return personaNavigation(personRoles)
  if (type === 'organization') return organizationNavigation
  if (type === 'personal' && role === 'atleta') return athleteNavigation
  if (type === 'personal' && role === 'entrenador') return trainerNavigation
  if (type === 'personal' && role === 'staff') return staffNavigation
  if (type === 'personal' && role === 'directivo') return organizationNavigation
  if (type === 'team' && role === 'entrenador') return trainerNavigation
  if (type === 'team' && role === 'staff') return staffNavigation
  if (type === 'team' && role === 'atleta') return athleteNavigation
  if (type === 'team') return teamNavigation
  if (!activeContext && accountType === 'organizacion') return organizationNavigation
  if (!activeContext && accountType === 'equipo') return teamNavigation
  if (!activeContext && isTrainer) return trainerNavigation
  if (!activeContext && isStaff) return staffNavigation
  return personNavigation
}
