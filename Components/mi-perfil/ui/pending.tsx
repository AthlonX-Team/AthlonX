'use client'

import type { ReactNode } from 'react'

export function Pending({ children }: { children: ReactNode }) {
  return <p className="rounded-[10px] border border-dashed border-[var(--ax-line-strong)] px-4 py-3 text-[13px] text-[var(--ax-muted)]">{children}</p>
}

// Nota dentro de una tarjeta (componente "aviso" neutro de Figma).
