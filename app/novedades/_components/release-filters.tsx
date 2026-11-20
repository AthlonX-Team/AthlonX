'use client'

import { Search } from 'lucide-react'
import { FilterDropdown } from './filter-dropdown'
import { Release } from './types'

export const MAX_VISIBLE = 8

// Mes de publicación como clave (2026-11) y su nombre ("noviembre de 2026").
export function monthKey(value: string | null) {
  return value ? value.slice(0, 7) : ''
}

function monthLabel(key: string) {
  const [year, month] = key.split('-').map(Number)
  const label = new Intl.DateTimeFormat('es-PA', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(year, month - 1, 1)))
  return label.charAt(0).toUpperCase() + label.slice(1)
}

// Filtra por número de versión (texto) y por rango de meses (desde y hasta, incluidos).
export function filterReleases(releases: Release[], query: string, from: string, to: string) {
  const text = query.trim().toLowerCase().replace(/^v/, '')
  return releases.filter((release) => {
    const version = release.version.toLowerCase().replace(/^v/, '')
    const month = monthKey(release.published_at)
    return (!text || version.includes(text)) && (!from || month >= from) && (!to || month <= to)
  })
}

const fieldClass =
  'w-full rounded-[10px] border border-white/15 bg-[#061019]/80 px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#B4FF45]/60 focus:outline-none'

export function ReleaseFilters({
  releases,
  query,
  onQuery,
  from,
  onFrom,
  to,
  onTo,
}: {
  releases: Release[]
  query: string
  onQuery: (value: string) => void
  from: string
  onFrom: (value: string) => void
  to: string
  onTo: (value: string) => void
}) {
  // Meses con versiones, del más antiguo al más reciente.
  const months = Array.from(new Set(releases.map((release) => monthKey(release.published_at)).filter(Boolean))).sort()
  // Si el rango queda al revés, el otro extremo se mueve al mismo mes.
  function changeFrom(value: string) {
    onFrom(value)
    if (to && value > to) onTo(value)
  }
  function changeTo(value: string) {
    onTo(value)
    if (from && value && value < from) onFrom(value)
  }
  const options = (empty: string) => [{ value: '', label: empty }, ...months.map((key) => ({ value: key, label: monthLabel(key) }))]
  return (
    <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
      <label className="relative block self-end">
        <span className="sr-only">Buscar por número de versión</span>
        <Search size={16} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
        <input type="search" inputMode="decimal" value={query} onChange={(event) => onQuery(event.target.value)} placeholder="Versión, ej. 2.5" className={`${fieldClass} pl-9`} />
      </label>
      <FilterDropdown label="Desde" value={from} options={options('El inicio')} onChange={changeFrom} />
      <FilterDropdown label="Hasta" value={to} options={options('Hoy')} onChange={changeTo} />
    </div>
  )
}
