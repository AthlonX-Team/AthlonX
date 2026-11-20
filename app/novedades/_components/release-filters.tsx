'use client'

import { Search } from 'lucide-react'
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

// Filtra por número de versión (texto) y por mes de publicación. Muestra las 8 más recientes que coinciden.
export function filterReleases(releases: Release[], query: string, month: string) {
  const text = query.trim().toLowerCase().replace(/^v/, '')
  return releases.filter((release) => {
    const version = release.version.toLowerCase().replace(/^v/, '')
    return (!text || version.includes(text)) && (!month || monthKey(release.published_at) === month)
  })
}

const fieldClass =
  'w-full rounded-[10px] border border-white/15 [color-scheme:dark] bg-[#061019]/80 px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#B4FF45]/60 focus:outline-none'

export function ReleaseFilters({
  releases,
  query,
  onQuery,
  month,
  onMonth,
}: {
  releases: Release[]
  query: string
  onQuery: (value: string) => void
  month: string
  onMonth: (value: string) => void
}) {
  const months = Array.from(new Set(releases.map((release) => monthKey(release.published_at)).filter(Boolean)))
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
      <label className="relative block">
        <span className="sr-only">Buscar por número de versión</span>
        <Search size={16} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
        <input type="search" inputMode="decimal" value={query} onChange={(event) => onQuery(event.target.value)} placeholder="Versión, ej. 2.5" className={`${fieldClass} pl-9`} />
      </label>
      <label className="block">
        <span className="sr-only">Filtrar por fecha</span>
        <select value={month} onChange={(event) => onMonth(event.target.value)} className={fieldClass}>
          <option value="">Todas las fechas</option>
          {months.map((key) => (
            <option key={key} value={key}>
              {monthLabel(key)}
            </option>
          ))}
        </select>
      </label>
    </div>
  )
}
