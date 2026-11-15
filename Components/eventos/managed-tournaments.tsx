'use client'

import { Gavel } from 'lucide-react'
import { Badge, ButtonLink, Card, CardHeader } from '../mi-equipo/ui'
import { useManagedTournaments } from './use-managed-tournaments'

const statusLabels: Record<string, string> = { in_progress: 'En curso', finished: 'Finalizado' }

function formatDate(value: string) {
  return new Intl.DateTimeFormat('es-PA', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(value))
}

// Torneos que gestionas como árbitro o juez. Solo aparece si tienes permisos vigentes; cada permiso
// vence en su fecha o cuando el dueño del torneo lo revoca.
export function ManagedTournaments() {
  const { tournaments, error } = useManagedTournaments()
  if (!tournaments.length && !error) return null
  return (
    <Card labelledBy="torneos-que-gestionas" className="space-y-4">
      <CardHeader id="torneos-que-gestionas" title="Torneos que gestionas" subtitle="Permisos de árbitro o juez. Pueden revocarse en cualquier momento." />
      {error && (
        <p role="alert" className="text-sm text-[var(--ax-danger-text)]">
          {error}
        </p>
      )}
      <ul className="divide-y divide-[var(--ax-line)]">
        {tournaments.map((item) => (
          <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[var(--ax-surface-raised)] text-[var(--ax-muted)]">
                <Gavel size={18} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="truncate font-semibold text-[var(--ax-text)]">{item.name}</p>
                <p className="text-[13px] text-[var(--ax-muted)]">{`Vigencia: ${formatDate(item.startsAt)} al ${formatDate(item.endsAt)}`}</p>
              </div>
              {statusLabels[item.status] && <Badge tone="success">{statusLabels[item.status]}</Badge>}
            </div>
            <ButtonLink href={`/torneos/ver/${item.tournamentId}`} variant="primary">
              Gestionar torneo
            </ButtonLink>
          </li>
        ))}
      </ul>
    </Card>
  )
}
