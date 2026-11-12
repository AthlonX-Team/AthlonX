'use client'

import Link from 'next/link'
import { ArrowLeft } from 'lucide-react';

export function Shell({ children }: { children: React.ReactNode }) {
  return <main className="min-h-screen bg-[var(--ax-bg)] px-5 py-8 text-[var(--ax-text)] lg:ml-64 lg:px-10"><div className="mx-auto max-w-[1280px]"><Link href="/busqueda" className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-[var(--ax-muted)] hover:text-[var(--ax-accent-text)]"><ArrowLeft size={18} />Volver a la búsqueda</Link>{children}</div></main>
}
