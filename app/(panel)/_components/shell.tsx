'use client'

import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

// Contenedor de las páginas de perfil del panel. showBack agrega el enlace para volver a la búsqueda.
export function Shell({ children, showBack = false }: { children: React.ReactNode; showBack?: boolean }) {
  return (
    <main className="min-h-screen bg-[var(--ax-bg)] px-5 py-8 text-[var(--ax-text)] lg:ml-64 lg:px-10">
      <div className="mx-auto max-w-[1280px]">
        {showBack && (
          <Link href="/busqueda" className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-[var(--ax-muted)] hover:text-[var(--ax-accent-text)]">
            <ArrowLeft size={18} />
            Volver a la búsqueda
          </Link>
        )}
        {children}
      </div>
    </main>
  )
}
