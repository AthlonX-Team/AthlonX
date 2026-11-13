'use client'

import { usePathname } from 'next/navigation'
import { useRef, useState } from 'react'
import { links } from '../../menu/utils'
import type { createMenuPart1 } from '../actions/part-1'

// Estado y valores derivados de menu.
export function useMenuState() {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()
  const activeHref = links.find((link) => link.href === pathname)?.href ?? null
  const activeLabel = links.find((link) => link.href === pathname)?.label ?? ''
  // La barrita verde se mueve desde el enlace anterior hasta el activo.
  const linkRefs = useRef<Record<string, HTMLAnchorElement | null>>({})
  const [indicator, setIndicator] = useState({ left: 0, width: 0, visible: false })
  return {
    open,
    setOpen,
    pathname,
    activeHref,
    activeLabel,
    linkRefs,
    indicator,
    setIndicator,
  }
}

export type MenuVm = ReturnType<typeof useMenuState> & ReturnType<typeof createMenuPart1>
