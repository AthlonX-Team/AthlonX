'use client'

import { useEffect, useLayoutEffect } from 'react';
import { CLOSE_MS } from '../../utils';
import type { FilterselectVm } from './filter-select-vm';

// Efectos de filter-select: sincronizan con el estado y con los datos.
export function useFilterselectSync(vm: FilterselectVm) {
  const { open, setOpen, active, setPresent, triggerRef, listRef, searchRef, measure } = vm
  useEffect(() => {
      if (open) {
        setPresent(true)
        return
      }
      const timer = window.setTimeout(() => setPresent(false), CLOSE_MS)
      return () => window.clearTimeout(timer)
    }, [open])
  
  useLayoutEffect(() => {
      if (!open) return
      measure()
      function onScroll(event: Event) {
        if (listRef.current?.contains(event.target as Node)) return
        measure()
      }
      window.addEventListener('resize', measure)
      window.addEventListener('scroll', onScroll, true)
      return () => {
        window.removeEventListener('resize', measure)
        window.removeEventListener('scroll', onScroll, true)
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open])
  
  useEffect(() => {
      if (!open) return
      function onPointerDown(event: MouseEvent) {
        const target = event.target as Node
        if (!triggerRef.current?.contains(target) && !listRef.current?.contains(target)) setOpen(false)
      }
      document.addEventListener('mousedown', onPointerDown)
      return () => document.removeEventListener('mousedown', onPointerDown)
    }, [open])
  
  useEffect(() => {
      if (!open) return
      if (searchRef.current) searchRef.current.focus()
      else listRef.current?.focus()
    }, [open])
  
  useEffect(() => {
      if (!open) return
      listRef.current?.querySelector<HTMLElement>('[data-active="true"]')?.scrollIntoView({ block: 'nearest' })
    }, [active, open])
}
