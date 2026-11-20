import type { ReactNode } from 'react'
import { Release, releaseAnchor, releaseDate } from './types'

// Índice de versiones: columna fija en escritorio y fila desplazable en móvil.
export function VersionsIndex({ releases, filters, total }: { releases: Release[]; filters: ReactNode; total: number }) {
  return (
    <nav aria-label="Versiones" className="min-w-0 lg:sticky lg:top-28 lg:self-start">
      <p className="font-heading mb-4 text-xs font-semibold uppercase tracking-[.30em] text-slate-400">Versiones</p>
      <div className="mb-4">{filters}</div>
      {total > releases.length && <p className="mb-3 text-xs text-slate-400">Las {releases.length} más recientes de {total}. Usa el filtro para ver otras.</p>}
      {!releases.length && <p className="text-sm text-slate-400">Ninguna versión coincide.</p>}
      <ul className="-mx-6 flex gap-2 overflow-x-auto px-6 pb-2 lg:mx-0 lg:flex-col lg:gap-1 lg:overflow-visible lg:px-0">
        {releases.map((release) => (
          <li key={release.version} className="shrink-0">
            <a
              href={`#${releaseAnchor(release.version)}`}
              className="block rounded-[10px] border border-white/10 px-4 py-2.5 transition-colors hover:border-[#B4FF45]/40 hover:bg-white/[0.04] lg:border-transparent"
            >
              <span className="font-display block text-xl uppercase leading-none text-white">{release.version}</span>
              <span className="mt-1 block whitespace-nowrap text-xs text-slate-400">{releaseDate(release.published_at) ?? release.title}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
