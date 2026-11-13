'use client'

import Link from 'next/link'
import { cx } from '../../mi-equipo/ui'

export function TeamsTabs({ active }: { active: 'equipos' | 'torneos' }) {
  const tab = (id: 'equipos' | 'torneos', label: string, href: string) => (
    <Link
      href={href}
      aria-current={active === id ? 'page' : undefined}
      className={cx(
        'inline-flex h-[34px] items-center rounded-full px-3.5 text-[13px] font-medium',
        active === id ? 'bg-[var(--ax-accent)] text-[var(--ax-on-accent)]' : 'border border-[var(--ax-line-strong)] text-[var(--ax-text)]'
      )}
    >
      {label}
    </Link>
  )
  return (
    <div className="flex gap-1.5">
      {tab('equipos', 'Equipos', '/equipos')}
      {tab('torneos', 'Torneos', '/equipos?vista=torneos')}
    </div>
  )
}

// Reportes: CSV descargable y PDF por la impresión del navegador ("Guardar como PDF").
