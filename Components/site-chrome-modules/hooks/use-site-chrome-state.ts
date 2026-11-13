'use client'

import { useRef, useState, ReactNode } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { AuthMode } from '../actions/part-1'
import { PUBLIC_ORDER, basePath } from '../../site-chrome/utils'
import type { createSitechromePart1 } from '../actions/part-1'

// Estado y valores derivados de site-chrome.
export function useSitechromeState({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const pageRef = useRef<HTMLDivElement>(null)
  const busy = useRef(false)
  const arrived = useRef<(() => void) | null>(null)
  const closeTimer = useRef<number | null>(null)
  const isPublic = PUBLIC_ORDER.includes(basePath(pathname))
  // Acceso: el modal aparece sobre la página actual con un efecto glass progresivo.
  const [auth, setAuth] = useState<{ mode: AuthMode | null; shown: boolean }>({ mode: null, shown: false })
  return {
    children,
    pathname,
    router,
    pageRef,
    busy,
    arrived,
    closeTimer,
    isPublic,
    auth,
    setAuth,
  }
}

export type SitechromeVm = ReturnType<typeof useSitechromeState> & ReturnType<typeof createSitechromePart1>
