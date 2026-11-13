'use client'

import { CalendarDays, Info } from 'lucide-react'
import Link from 'next/link'
import { Card, CardHeader, EmptyState, Notice } from '../../../mi-equipo/ui'
import { TeamSessionLast } from './team-session-last'
import { TeamSessionNext } from './team-session-next'
import { useTeamSessions } from './use-team-sessions'

export function TeamSessions({ teamId }: { teamId?: string }) {
  const vm = useTeamSessions(teamId)
  const { datos, error, mensaje } = vm
  if (!datos) return null
  const { proximo, ultimo } = datos

  if (!proximo && !ultimo) {
    return (
      <Card>
        <CardHeader id="sesiones" title="Sesiones del equipo" subtitle="Las programa tu entrenador en el calendario." />
        <div className="mt-4">
          <EmptyState icon={CalendarDays} title="Sin entrenamientos" description="Cuando tu entrenador cree un entrenamiento en el calendario, aparecerá aquí." />
        </div>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader
        id="sesiones"
        title="Sesiones del equipo"
        subtitle={`${proximo?.equipo ?? ultimo?.equipo ?? ''} · las programa tu entrenador`}
        actions={
          <Link href="/calendario" className="text-[13px] font-bold text-[var(--ax-accent-text)] underline-offset-4 hover:underline">
            Ver calendario
          </Link>
        }
      />
      {error && (
        <div className="mt-4">
          <Notice tone="danger" icon={Info}>
            {error}
          </Notice>
        </div>
      )}
      {mensaje && (
        <div className="mt-4">
          <Notice tone="success" icon={Info}>
            {mensaje}
          </Notice>
        </div>
      )}

      <div className="mt-4 grid gap-4">
        {proximo && <TeamSessionNext vm={vm} />}
        {ultimo && <TeamSessionLast vm={vm} />}
      </div>
    </Card>
  )
}
