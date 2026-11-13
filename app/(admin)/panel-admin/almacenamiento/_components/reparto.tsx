'use client'

import { Linea } from './types'
import { tamano } from './utils'

export function Reparto({ titulo, lineas, vacio }: { titulo: string; lineas: Linea[]; vacio: string }) {
  if (lineas.length === 0) return <p className="mt-3 text-sm text-[var(--ax-muted)]">{vacio}</p>
  return (
    <div className="mt-4">
      <p className="text-[11px] font-bold uppercase tracking-[.12em] text-[var(--ax-muted)]">{titulo}</p>
      <ul className="mt-2 grid gap-2">
        {lineas.map((l, i) => (
          <li key={i} className="flex flex-wrap items-center gap-3 rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface-sunken)] px-3 py-2">
            <span className="min-w-0 flex-1 truncate text-sm text-[var(--ax-text)]">{l.bucket ?? l.equipo}</span>
            <span className="text-xs text-[var(--ax-muted)]">
              {l.cantidad} archivo{l.cantidad === 1 ? '' : 's'}
            </span>
            <span className="text-sm font-semibold tabular-nums text-[var(--ax-text)]">{tamano(l.bytes)}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

// Consumo de almacenamiento: Supabase (base de datos y archivos) y Cloudflare R2.
// El consumo de R2 sale de nuestra propia tabla de subidas: la API de Cloudflare
// no entrega el uso sin un token de facturación.
