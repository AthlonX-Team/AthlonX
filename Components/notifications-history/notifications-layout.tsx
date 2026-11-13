'use client'

import { X } from 'lucide-react'
import { ReactNode } from 'react'
import { Card, Notice, PageHeader } from '../mi-equipo/ui'

export function NotificationsLayout({ message, actions, children }: { message?: string; actions?: ReactNode; children: ReactNode }) {
  return (
    <main className="ax-v2 min-h-screen bg-transparent text-[var(--ax-text)] lg:ml-64">
      <div className="mx-auto max-w-[1184px] space-y-5 px-4 pb-16 pt-5 sm:space-y-6 sm:px-8 sm:pt-8 lg:px-10">
        <div className="max-w-[880px] space-y-5 sm:space-y-6">
          <PageHeader title="Notificaciones" description="Invitaciones, solicitudes y avisos de tu cuenta. Responde las pendientes desde aquí." actions={actions} />
          {message && (
            <Notice tone="danger" icon={X}>
              {message}
            </Notice>
          )}
          <Card className="space-y-2">{children}</Card>
        </div>
      </div>
    </main>
  )
}
