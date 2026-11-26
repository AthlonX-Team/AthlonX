'use client'

import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

// Contenedor de los estados de carga y error de los perfiles públicos (mismo ancho que ProfilePage).
// showBack agrega el enlace para volver a la búsqueda.
export function Shell({ children, showBack = false }: { children: React.ReactNode; showBack?: boolean }) {
  return (
    <main className="ax-v2 min-h-screen bg-transparent text-[var(--ax-text)] lg:ml-64">
      <div className="mx-auto max-w-[1184px] space-y-5 px-4 pb-16 pt-5 sm:px-8 sm:pt-8 lg:px-10">
        {showBack && (
          <Link href="/busqueda" className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--ax-muted)] transition-colors hover:text-[var(--ax-accent-text)]">
            <ArrowLeft size={16} aria-hidden="true" />
            Volver a la búsqueda
          </Link>
        )}
        {children}
      </div>
    </main>
  )
}
