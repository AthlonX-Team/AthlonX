'use client'

import { ChevronLeft, ChevronRight } from 'lucide-react'
import { IconButton, Segment } from '../../mi-equipo/ui'

type Elemento = number | 'hueco-inicio' | 'hueco-fin'

// Con muchas páginas se muestran la primera, la última y las vecinas de la actual.
function paginasVisibles(actual: number, total: number): Elemento[] {
  if (total <= 7) return Array.from({ length: total }, (_, indice) => indice + 1)
  const cercanas = [actual - 1, actual, actual + 1].filter((n) => n > 1 && n < total)
  const elementos: Elemento[] = [1]
  if (cercanas[0] > 2) elementos.push('hueco-inicio')
  elementos.push(...cercanas)
  if (cercanas[cercanas.length - 1] < total - 1) elementos.push('hueco-fin')
  elementos.push(total)
  return elementos
}

export function Paginador({ pagina, total, onCambiar }: { pagina: number; total: number; onCambiar: (pagina: number) => void }) {
  if (total <= 1) return null
  return (
    <nav aria-label="Páginas de ejercicios" className="flex flex-wrap items-center justify-center gap-2 pt-1">
      <IconButton icon={ChevronLeft} label="Página anterior" size={36} disabled={pagina <= 1} onClick={() => onCambiar(pagina - 1)} />
      {paginasVisibles(pagina, total).map((elemento) =>
        typeof elemento === 'number' ? (
          <Segment key={elemento} active={elemento === pagina} label={String(elemento)} onClick={() => onCambiar(elemento)} />
        ) : (
          <span key={elemento} aria-hidden="true" className="px-1 text-[var(--ax-muted)]">
            …
          </span>
        )
      )}
      <IconButton icon={ChevronRight} label="Página siguiente" size={36} disabled={pagina >= total} onClick={() => onCambiar(pagina + 1)} />
    </nav>
  )
}
