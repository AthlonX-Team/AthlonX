'use client'

import type { FeedItem } from '../../../lib/athlete-calendar'
import { Badge, Button, ButtonLink, Card, CardHeader } from '../ui'
import type { Attendance, TeamFee } from './use-team-overview'

const responses: Array<{ value: Attendance; label: string }> = [
  { value: 'voy', label: 'Voy' },
  { value: 'tal_vez', label: 'Tal vez' },
  { value: 'no_voy', label: 'No voy' },
]

function dayLabel(value: string) {
  const date = new Date(value)
  const weekday = new Intl.DateTimeFormat('es-PA', { weekday: 'short' }).format(date).replace('.', '').toUpperCase()
  return `${weekday} ${date.getDate()}`
}

function timeLabel(value: string) {
  return new Intl.DateTimeFormat('es-PA', { hour: 'numeric', minute: '2-digit' }).format(new Date(value))
}

// Próximas actividades del equipo. Quien puede asistir responde Voy, Tal vez o No voy; el directivo solo las ve.
export function ActivitiesCard({ items, canRespond, onRespond }: { items: FeedItem[]; canRespond: boolean; onRespond: (item: FeedItem, response: Attendance) => void }) {
  return (
    <Card labelledBy="equipo-actividades" className="space-y-3">
      <CardHeader id="equipo-actividades" title="Próximas actividades" subtitle="Los próximos 30 días" />
      {!items.length && <p className="text-sm text-[var(--ax-muted)]">No hay actividades del equipo en los próximos 30 días.</p>}
      <ul className="divide-y divide-[var(--ax-line)]">
        {items.map((item) => (
          <li key={`${item.id}-${item.starts_at}`} className="flex flex-wrap items-center justify-between gap-3 py-3">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[10px] bg-[var(--ax-surface-raised)] text-[12px] font-semibold">
                {dayLabel(item.starts_at)}
              </span>
              <div className="min-w-0">
                <p className="truncate font-medium text-[var(--ax-text)]">{item.title}</p>
                <p className="text-[13px] text-[var(--ax-muted)]">{[item.location, item.all_day ? 'Todo el día' : timeLabel(item.starts_at)].filter(Boolean).join(' · ')}</p>
              </div>
            </div>
            {canRespond ? (
              <div className="flex gap-2" role="group" aria-label={`Asistencia a ${item.title}`}>
                {responses.map((option) => (
                  <Button key={option.value} size="sm" variant={item.my_response === option.value ? 'primary' : 'secondary'} onClick={() => onRespond(item, option.value)}>
                    {option.label}
                  </Button>
                ))}
              </div>
            ) : (
              <span className="text-[12px] text-[var(--ax-muted)]">Solo lectura</span>
            )}
          </li>
        ))}
      </ul>
    </Card>
  )
}

// Cuota del atleta en el mes actual.
export function FeeCard({ fee }: { fee: TeamFee | null }) {
  const paid = fee?.status === 'pagado'
  return (
    <Card labelledBy="equipo-cuota" className="space-y-3">
      <CardHeader id="equipo-cuota" title="Mi cuota" actions={<Badge tone="neutral">Atleta</Badge>} />
      <p className="font-display text-[48px] leading-none">{fee ? `$${fee.fee.toFixed(2)}` : '—'}</p>
      <p className="text-[13px] text-[var(--ax-muted)]">al mes</p>
      {fee && <Badge tone={paid ? 'success' : 'warning'}>{paid ? 'Pagada este mes' : `Pendiente${fee.pending_months > 1 ? ` · ${fee.pending_months} meses` : ''}`}</Badge>}
    </Card>
  )
}

// Plantilla: el entrenador la gestiona; staff y directivo la ven en modo lectura.
export function RosterCard({ teamId, players, manage, roleLabel }: { teamId: string; players: number | null; manage: boolean; roleLabel: string }) {
  return (
    <Card labelledBy="equipo-plantilla" className="flex flex-col gap-3">
      <CardHeader id="equipo-plantilla" title="Plantilla" actions={<Badge tone="success">{roleLabel}</Badge>} />
      <p className="font-display text-[48px] leading-none">{players ?? '—'}</p>
      <p className="text-[13px] text-[var(--ax-muted)]">{manage ? 'jugadores en el equipo' : 'jugadores · modo lectura'}</p>
      <div className="mt-auto">
        <ButtonLink href={manage ? `/entrenador/equipo/${teamId}` : `/equipos/${teamId}`} variant={manage ? 'primary' : 'secondary'}>
          {manage ? 'Gestionar plantilla' : 'Ver plantilla'}
        </ButtonLink>
      </div>
    </Card>
  )
}

// Convocatorias: el entrenador las gestiona; el atleta ve las suyas.
export function CallupsCard({ teamId, coach, athlete }: { teamId: string; coach: boolean; athlete: boolean }) {
  return (
    <Card labelledBy="equipo-convocatorias" className="flex flex-col gap-3">
      <CardHeader id="equipo-convocatorias" title="Convocatorias" subtitle={coach ? 'Arma las listas de cada fecha.' : 'Revisa si estás convocado.'} />
      <div className="mt-auto flex flex-wrap gap-2">
        {coach && (
          <ButtonLink href={`/entrenador/equipo/${teamId}`} variant="primary">
            Gestionar convocatoria
          </ButtonLink>
        )}
        {athlete && (
          <ButtonLink href="/atleta" variant={coach ? 'secondary' : 'primary'}>
            Mis convocatorias
          </ButtonLink>
        )}
      </div>
    </Card>
  )
}
