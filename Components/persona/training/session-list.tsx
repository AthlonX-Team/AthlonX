'use client'

import { Dumbbell, FileText, Pencil, Trash2 } from 'lucide-react'
import { Badge, Button, Card, CardHeader, EmptyState, Segment } from '../../mi-equipo/ui'
import { formatDate } from './format'
import { responseLabels, type Division, type Response, type Session } from './types'

// Lista de sesiones: para el entrenador, respuestas y acciones; para el atleta, su respuesta.
export function SessionList({
  sessions,
  divisions,
  isCoach,
  myResponse,
  countFor,
  onRespond,
  onEdit,
  onRemove,
  onOpenPlan,
}: {
  sessions: Session[]
  divisions: Division[]
  isCoach: boolean
  myResponse: (sessionId: string) => Response['status'] | undefined
  countFor: (sessionId: string, status: Response['status']) => number
  onRespond: (sessionId: string, status: Response['status']) => void
  onEdit: (s: Session) => void
  onRemove: (id: string) => void
  onOpenPlan: (ruta: string) => void
}) {
  return (
    <Card labelledBy="sesiones">
      <CardHeader id="sesiones" title="Sesiones" subtitle={sessions.length ? `${sessions.length} programadas` : undefined} />
      {sessions.length === 0 ? (
        <div className="mt-4">
          <EmptyState icon={Dumbbell} title="Sin sesiones todavía" description={isCoach ? 'Cuando asignes una sesión, aparecerá aquí.' : 'Tu entrenador aún no ha programado entrenamientos.'} />
        </div>
      ) : (
        <ul className="mt-4 divide-y divide-[var(--ax-line)]">
          {sessions.map((s) => (
            <li key={s.id} className="space-y-3 py-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[var(--ax-text)]">{s.title}</p>
                  <p className="mt-0.5 text-xs text-[var(--ax-muted)]">
                    {formatDate(s.starts_at)} · {s.division_id ? (divisions.find((d) => d.id === s.division_id)?.name ?? 'División') : 'Todo el equipo'}
                  </p>
                  {s.calendar_event_id && <p className="mt-1 text-xs text-[var(--ax-accent-text)]">Enlazada al calendario</p>}
                </div>
                {isCoach ? (
                  <div className="flex items-center gap-2">
                    <Badge tone="neutral">
                      {countFor(s.id, 'voy')} voy · {countFor(s.id, 'tal_vez')} tal vez · {countFor(s.id, 'no_voy')} no voy
                    </Badge>
                    <Button variant="ghost" icon={Pencil} aria-label="Editar sesión" onClick={() => onEdit(s)} />
                    <Button variant="ghost" icon={Trash2} aria-label="Borrar sesión" onClick={() => onRemove(s.id)} />
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2" role="group" aria-label="Tu respuesta">
                    {(Object.keys(responseLabels) as Response['status'][]).map((status) => (
                      <Segment key={status} active={myResponse(s.id) === status} label={responseLabels[status]} onClick={() => onRespond(s.id, status)} />
                    ))}
                  </div>
                )}
              </div>
              {s.plan_path && (
                <Button variant="secondary" icon={FileText} onClick={() => onOpenPlan(s.plan_path as string)}>
                  Ver plan: {s.plan_nombre ?? 'documento'}
                </Button>
              )}
              {s.exercises.length > 0 && (
                <ol className="list-decimal space-y-1 pl-5 text-sm text-[var(--ax-text-secondary)]">
                  {s.exercises.map((ex) => (
                    <li key={ex.id}>
                      {ex.name}
                      {ex.detail ? <span className="text-[var(--ax-muted)]"> · {ex.detail}</span> : null}
                    </li>
                  ))}
                </ol>
              )}
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}
