'use client'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'

// Indicador deslizante: se mueve desde el ítem anterior hasta el activo.
// Las secciones cambian al cargar la cuenta, así que se vuelve a medir con cada cambio de lista, de tamaño y de cuadro.
export function useSidebarIndicator({ activeKey, navSignature, open }: { activeKey: string; navSignature: string; open: boolean }) {
  const navRef = useRef<HTMLElement>(null)
  const itemRefs = useRef<Record<string, HTMLElement | null>>({})
  const [indicator, setIndicator] = useState({ top: 0, height: 0, visible: false })
  const [layoutTick, setLayoutTick] = useState(0)

  useEffect(() => {
    const onResize = () => setLayoutTick((tick) => tick + 1)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  useEffect(() => {
    const nav = navRef.current
    if (!nav || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(() => setLayoutTick((tick) => tick + 1))
    observer.observe(nav)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setLayoutTick((tick) => tick + 1))
    return () => window.cancelAnimationFrame(frame)
  }, [navSignature, activeKey])

  useLayoutEffect(() => {
    const node = activeKey ? itemRefs.current[activeKey] : null
    if (!node) {
      setIndicator((current) => (current.visible ? { ...current, visible: false } : current))
      return
    }
    setIndicator({ top: node.offsetTop, height: node.offsetHeight, visible: true })
  }, [activeKey, layoutTick, open, navSignature])

  return { navRef, itemRefs, indicator }
}
