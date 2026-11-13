'use client'

import type { ReactNode } from 'react'
import { Clock3 } from 'lucide-react'
import { Card, CardHeader, Notice, PageHeader } from '../mi-equipo/ui'
import { Chip } from '../organizacion/plan-ui/chip'

// Contenedor de las pantallas de la cuenta personal (atleta y entrenador), con los tokens del rediseño.
export function PersonaShell({ children }: { children: ReactNode }) {
  return (
    <main className="ax-v2 min-h-screen bg-transparent text-[var(--ax-text)] lg:ml-64">
      <div className="mx-auto max-w-[1184px] space-y-5 px-4 pb-16 pt-5 sm:space-y-6 sm:px-8 sm:pt-8 lg:px-10">{children}</div>
    </main>
  )
}

export type PendingItem = { label: string; plan: 'Free' | 'Pro'; note?: string }

