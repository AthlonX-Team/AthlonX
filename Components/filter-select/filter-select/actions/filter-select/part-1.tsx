'use client'

import { KeyboardEvent } from 'react';
import { MAX_LIST_HEIGHT, VIEWPORT_MARGIN } from '../../../utils';
import type { useFilterselectState } from '../../_hooks/use-filter-select-state';

export function createFilterselectPart1(ctx: ReturnType<typeof useFilterselectState>) {
  const { value, options, onChange, open, setOpen, setQuery, active, setActive, setListStyle, setPresent, triggerRef, filtered } = ctx

  function measure() {
      const trigger = triggerRef.current
      if (!trigger) return
      const rect = trigger.getBoundingClientRect()
      const spaceBelow = window.innerHeight - rect.bottom - VIEWPORT_MARGIN
      const spaceAbove = rect.top - VIEWPORT_MARGIN
      const openUp = spaceBelow < 220 && spaceAbove > spaceBelow
      const available = openUp ? spaceAbove : spaceBelow
      const maxHeight = Math.max(180, Math.min(MAX_LIST_HEIGHT, available))
      setListStyle({
        left: rect.left,
        width: rect.width,
        maxHeight,
        ...(openUp ? { bottom: window.innerHeight - rect.top + 8 } : { top: rect.bottom + 8 }),
      })
    }
  function openList() {
      measure()
      setPresent(true)
      setQuery('')
      setActive(Math.max(0, options.findIndex((option) => option.value === value)))
      setOpen(true)
    }
  function choose(nextValue: string) {
      onChange(nextValue)
      setOpen(false)
      triggerRef.current?.focus()
    }
  function onTriggerKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) {
        event.preventDefault()
        if (!open) openList()
      }
    }
  function onListKeyDown(event: KeyboardEvent<HTMLDivElement>) {
      if (event.key === 'ArrowDown') {
        event.preventDefault()
        setActive((current) => Math.min(filtered.length - 1, current + 1))
      } else if (event.key === 'ArrowUp') {
        event.preventDefault()
        setActive((current) => Math.max(0, current - 1))
      } else if (event.key === 'Enter') {
        event.preventDefault()
        const option = filtered[active]
        if (option) choose(option.value)
      } else if (event.key === 'Escape') {
        event.preventDefault()
        setOpen(false)
        triggerRef.current?.focus()
      }
    }

  return {
    measure,
    openList,
    choose,
    onTriggerKeyDown,
    onListKeyDown,
  }
}
