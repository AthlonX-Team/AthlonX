'use client'

import type { FeedItem } from '../../../lib/athlete-calendar'
import { Badge, Button, Card, CardHeader } from '../ui'
import type { Attendance, TeamFee } from './use-team-overview'
import { YappyPay } from './yappy-pay'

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

function feeLabel(fee: TeamFee, paid: boolean, exempt: boolean) {
  if (paid) return 'Pagada este mes'
  if (exempt) return 'Exonerada este mes'
  return `Pendiente${fee.pending_months > 1 ? ` · ${fee.pending_months} meses` : ''}`
}

// Cuota del atleta en el mes actual. Si el equipo conectó Yappy y la cuota está pendiente, se puede pagar aquí.
// Una cuota exonerada se muestra en $0.00 y sin opción de pagar.
export function FeeCard({ fee, teamId }: { fee: TeamFee | null; teamId?: string }) {
  const paid = fee?.status === 'pagado'
  const exempt = fee?.status === 'exento'
  return (
    <Card labelledBy="equipo-cuota" className="space-y-3">
      <CardHeader id="equipo-cuota" title="Mi cuota" actions={<Badge tone="neutral">Atleta</Badge>} />
      <p className="font-display text-[48px] leading-none">{fee ? `$${(exempt ? 0 : fee.fee).toFixed(2)}` : '—'}</p>
      <p className="text-[13px] text-[var(--ax-muted)]">{exempt ? 'este mes' : 'al mes'}</p>
      {fee && <Badge tone={paid ? 'success' : exempt ? 'neutral' : 'warning'}>{feeLabel(fee, paid, exempt)}</Badge>}
      {teamId && fee && !paid && !exempt && <YappyPay teamId={teamId} />}
    </Card>
  )
}

// Plantilla: el entrenador la gestiona; staff y directivo la ven en modo lectura. Abre la pestaña Plantilla.
export function RosterCard({ players, manage, roleLabel, onOpen }: { players: number | null; manage: boolean; roleLabel: string; onOpen: () => void }) {
  return (
    <Card labelledBy="equipo-plantilla" className="flex flex-col gap-3">
      <CardHeader id="equipo-plantilla" title="Plantilla" actions={<Badge tone="success">{roleLabel}</Badge>} />
      <p className="font-display text-[48px] leading-none">{players ?? '—'}</p>
      <p className="text-[13px] text-[var(--ax-muted)]">{manage ? 'jugadores en el equipo' : 'jugadores · modo lectura'}</p>
      <div className="mt-auto">
        <Button variant={manage ? 'primary' : 'secondary'} onClick={onOpen}>
          {manage ? 'Gestionar plantilla' : 'Ver plantilla'}
        </Button>
      </div>
    </Card>
  )
}

// Convocatorias: el entrenador las gestiona; el atleta ve las suyas. Abre la pestaña Convocatorias.
export function CallupsCard({ coach, onOpen }: { coach: boolean; onOpen: () => void }) {
  return (
    <Card labelledBy="equipo-convocatorias" className="flex flex-col gap-3">
      <CardHeader id="equipo-convocatorias" title="Convocatorias" subtitle={coach ? 'Arma las listas de cada fecha.' : 'Revisa si estás convocado.'} />
      <div className="mt-auto">
        <Button variant="primary" onClick={onOpen}>
          {coach ? 'Gestionar convocatoria' : 'Mis convocatorias'}
        </Button>
      </div>
    </Card>
  )
}
