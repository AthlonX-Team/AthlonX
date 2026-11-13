'use client'

import { Clock3, Pencil, Table2 } from 'lucide-react'
import { Card, CardHeader, cx, EmptyState } from '../../../../../../Components/mi-equipo/ui'
import { EditHistory } from '../_lib/types'

export function EditHistorySection({ history }: { history: EditHistory[] }) {
  const labels: Record<string, string> = {
    name: 'Nombre',
    season: 'Temporada',
    status: 'Estado',
    start_date: 'Fecha inicial',
    end_date: 'Fecha final',
    country: 'País',
    location: 'Ciudad',
    discipline_id: 'Disciplina',
    modality_id: 'Modalidad',
    divisions: 'Divisiones',
  }
  const fieldLabel = (field: string) => labels[field] || field.replace(/_\d+$/, '').replace(/[-_]/g, ' ')
  const delta = (value: number) => (value > 0 ? `+${value}` : String(value))
  return (
    <div className="ax-v2">
      <Card labelledBy="history-title">
        <CardHeader id="history-title" title="Historial de cambios" subtitle="Cada cambio queda registrado con su fecha y sus valores anteriores." />
        {history.length ? (
          <ol className="mt-4 divide-y divide-[var(--ax-line)]">
            {history.map((entry) => {
              const adjustment = entry.changes.type === 'standing_adjustment'
              const teams = Array.isArray(entry.changes.teams) ? entry.changes.teams : []
              return (
                <li key={entry.id} className="flex gap-3 py-3.5">
                  <span
                    aria-hidden="true"
                    className={cx(
                      'flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px]',
                      adjustment ? 'bg-[var(--ax-warning-soft)] text-[var(--ax-warning-text)]' : 'bg-[var(--ax-accent-soft)] text-[var(--ax-accent-text)]'
                    )}
                  >
                    {adjustment ? <Table2 size={15} /> : <Pencil size={15} />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                      <p className="text-sm font-semibold text-[var(--ax-text)]">{adjustment ? 'Ajuste de puntos en la tabla' : 'Torneo actualizado'}</p>
                      <time className="text-xs text-[var(--ax-muted)]">{new Date(entry.created_at).toLocaleString('es-PA', { dateStyle: 'medium', timeStyle: 'short' })}</time>
                    </div>
                    {adjustment ? (
                      <>
                        <p className="mt-1 text-[13px] text-[var(--ax-text-secondary)]">Motivo: {entry.changes.reason}</p>
                        <ul className="mt-1.5 space-y-0.5">
                          {teams.map((change: { team_id: string; team_name?: string; before: number; after: number }) => (
                            <li key={change.team_id} className="text-[13px] text-[var(--ax-muted)]">
                              {change.team_name || 'Equipo'}: <span className="tabular-nums">{delta(change.before)}</span> →{' '}
                              <span className="font-semibold tabular-nums text-[var(--ax-text)]">{delta(change.after)}</span>
                            </li>
                          ))}
                        </ul>
                      </>
                    ) : (
                      <ul className="mt-1 space-y-0.5">
                        {Object.entries(entry.changes).map(([field, change]) => (
                          <li key={field} className="text-[13px] text-[var(--ax-muted)]">
                            <span className="font-medium text-[var(--ax-text-secondary)]">{fieldLabel(field)}:</span> {change?.before || 'Sin valor'} →{' '}
                            <span className="font-semibold text-[var(--ax-text)]">{change?.after || 'Sin valor'}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </li>
              )
            })}
          </ol>
        ) : (
          <div className="mt-4">
            <EmptyState icon={Clock3} title="Sin cambios registrados" description="Aquí verás cada edición del torneo, de su fixture y de la tabla." />
          </div>
        )}
      </Card>
    </div>
  )
}
