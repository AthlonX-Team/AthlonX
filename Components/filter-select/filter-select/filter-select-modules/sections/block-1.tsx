'use client'

import { Check, ChevronDown, Search } from 'lucide-react'
import { createPortal } from 'react-dom'
import { SEARCH_THRESHOLD } from '../../../utils'
import type { FilterselectVm } from '../hooks/use-filter-select-state'

export function FilterselectBlock1({ vm }: { vm: FilterselectVm }) {
  const {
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
    present,
    triggerRef,
    listRef,
    searchRef,
    id,
    selected,
    filtered,
    openList,
    choose,
    onTriggerKeyDown,
    onListKeyDown,
  } = vm
  return (
    <>
      <span id={`${id}-label`} className="font-body text-xs tracking-[1.2px] text-[#91a8ba]">
        {label}
      </span>
      <button
        ref={triggerRef}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-labelledby={`${id}-label`}
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={onTriggerKeyDown}
        className={[
          'flex h-12 w-full cursor-pointer items-center justify-between gap-3 rounded-xl border bg-[#102536]',
          'px-4 text-left font-body text-sm font-semibold text-[#e8eef3] transition-all duration-300',
          'hover:border-[#b4ff45]/70 focus:outline-none focus-visible:border-[#b4ff45]',
          open ? 'border-[#b4ff45] shadow-[0_0_0_4px_rgba(180,255,69,.12)]' : 'border-[#29485d]',
        ].join(' ')}
      >
        <span className="truncate">{selected?.label ?? 'Seleccionar'}</span>
        <ChevronDown size={16} className={`shrink-0 text-[#91a8ba] transition-transform duration-300 ${open ? 'rotate-180 text-[#b4ff45]' : ''}`} />
      </button>
      {present &&
        createPortal(
          <div
            ref={listRef}
            tabIndex={-1}
            onKeyDown={onListKeyDown}
            className={[
              open ? 'ax-drop-in' : 'ax-drop-out pointer-events-none',
              'fixed z-[90] flex origin-top flex-col overflow-hidden rounded-2xl border border-[#31556b]',
              'bg-[#0b1d2c] shadow-2xl outline-none',
            ].join(' ')}
            style={listStyle}
          >
            {options.length > SEARCH_THRESHOLD && (
              <div className="shrink-0 border-b border-[#1f4057] p-2">
                <div className="relative">
                  <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#91a8ba]" />
                  <input
                    ref={searchRef}
                    value={query}
                    onChange={(event) => {
                      setQuery(event.target.value)
                      setActive(0)
                    }}
                    placeholder="Buscar..."
                    aria-label={`Buscar en ${label}`}
                    className="h-9 w-full rounded-lg border border-[#29485d] bg-[#102536] pl-9 pr-3 font-body text-sm text-[#e8eef3] outline-none placeholder:text-[#91a8ba] focus:border-[#b4ff45]"
                  />
                </div>
              </div>
            )}
            <div id={`${id}-list`} role="listbox" aria-labelledby={`${id}-label`} className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-1.5">
              {filtered.map((option, index) => {
                const isSelected = option.value === value
                const isActive = index === active
                return (
                  <button
                    key={option.value}
                    type="button"
                    style={{ animationDelay: `${Math.min(index, 10) * 45}ms` }}
                    role="option"
                    aria-selected={isSelected}
                    data-active={isActive}
                    onMouseEnter={() => setActive(index)}
                    onClick={() => choose(option.value)}
                    className={[
                      'ax-option-in flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2.5',
                      'text-left font-body text-sm transition-colors duration-150',
                      isActive ? 'bg-white/[.07] text-white' : 'text-[#c9d6e0]',
                      isSelected ? 'font-semibold text-[#b4ff45]' : '',
                    ].join(' ')}
                  >
                    <span className="truncate">{option.label}</span>
                    {isSelected && <Check size={15} className="shrink-0" />}
                  </button>
                )
              })}
              {!filtered.length && <p className="px-3 py-4 text-center font-body text-sm text-[#91a8ba]">Sin resultados</p>}
            </div>
          </div>,
          document.body
        )}
    </>
  )
}
