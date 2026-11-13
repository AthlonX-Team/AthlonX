'use client'

import { useLayoutEffect, useEffect, useState } from 'react'
import type { NavigationItem } from '../utils'
import { personaNavigation } from '../utils'
import { knownNavigation, updatesItem } from './dashboard-navigation'

// Guarda cómo se arma el menú cuando ya está listo, y lo lee antes de pintar la siguiente visita.
export function useNavigationCache({
  navReady,
  navigation,
  isPersonaAccount,
  personRoles,
  isPlatformAdmin,
}: {
  navReady: boolean
  navigation: NavigationItem[]
  isPersonaAccount: boolean
  personRoles: string[]
  isPlatformAdmin: boolean
}) {
  // En una cuenta de persona se guardan sus roles, para reconstruir el mismo menú (con Mi equipo y su ruta) mientras carga la cuenta.
  const navSnapshot = navigation.map((item) => item.href ?? item.label).join('|')
  useEffect(() => {
    if (!navReady) return
    const cache = { v: 2, persona: isPersonaAccount, roles: personRoles, admin: isPlatformAdmin, hrefs: navigation.filter((item) => item.href).map((item) => item.href) }
    try {
      window.localStorage.setItem('athlonx-nav-cache', JSON.stringify(cache))
    } catch {
      /* sin almacenamiento */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navReady, navSnapshot])

  // La copia guardada se lee al montar y antes de pintar (useLayoutEffect), para no desajustar el render del servidor
  // y para que el menú aparezca completo desde el primer cuadro. Sin copia, se muestran barras de carga, no una lista equivocada.
  const [cachedNavigation, setCachedNavigation] = useState<NavigationItem[] | null>(null)
  useLayoutEffect(() => {
    try {
      const raw = JSON.parse(window.localStorage.getItem('athlonx-nav-cache') ?? 'null')
      if (raw && raw.v === 2) {
        const base = raw.persona
          ? personaNavigation(Array.isArray(raw.roles) ? raw.roles : [])
          : (raw.hrefs as string[]).map((href) => knownNavigation.find((item) => item.href === href)).filter((item): item is NavigationItem => Boolean(item))
        setCachedNavigation(raw.admin ? [...base, updatesItem] : base)
      } else if (Array.isArray(raw)) {
        setCachedNavigation(raw.map((href: string) => knownNavigation.find((item) => item.href === href)).filter((item): item is NavigationItem => Boolean(item)))
      }
    } catch {
      /* sin copia guardada */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return cachedNavigation
}
