'use client'

import { CSSProperties, useId, useMemo, useRef, useState } from 'react'
import { FilterSelectProps } from '../../../types'
import type { createFilterselectPart1 } from '../actions/part-1'

// Estado y valores derivados de filter-select.
export function useFilterselectState({ label, value, options, onChange }: FilterSelectProps) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const [listStyle, setListStyle] = useState<CSSProperties>({})
  // La lista permanece montada un instante al cerrarse para poder animar la salida.
  const [present, setPresent] = useState(false)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const id = useId()
  const selected = options.find((option) => option.value === value)
  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    return normalized ? options.filter((option) => option.label.toLowerCase().includes(normalized)) : options
  }, [options, query])
  return {
    label,
    value,
    options,
    onChange,
    open,
    setOpen,
    query,
    setQuery,
    active,
    setActive,
    listStyle,
    setListStyle,
    present,
    setPresent,
    triggerRef,
    listRef,
    searchRef,
    id,
    selected,
    filtered,
  }
}

export type FilterselectVm = ReturnType<typeof useFilterselectState> & ReturnType<typeof createFilterselectPart1>
