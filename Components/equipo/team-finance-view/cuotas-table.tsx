'use client'

import Link from 'next/link'
import { Avatar, Card, CardHeader, Segment } from '../../mi-equipo/ui'
import { LimitMeter } from '../../organizacion/plan-ui/limit-meter'
import { money, monthName } from '../finance-shared'
import { FeeRow, Usage } from './types'

// Tabla de cuotas del mes: cada jugador con su foto (lleva a su perfil), estado (pagado, pendiente o exento) y meses pendientes.
export function CuotasTable({
  rows,
  monthDate,
  usage,
  limit,
  setStatus,
}: {
  rows: FeeRow[]
  monthDate: string
  usage: Usage
  limit: number | null
  setStatus: (row: FeeRow, status: FeeRow['status']) => void
}) {
  return (
    <Card className="flex flex-col gap-4">
      <CardHeader id="cuotas" title={`Cuotas de ${monthName(monthDate).toLowerCase()}`} />
      {limit !== null && usage && (
        <LimitMeter label="Jugadores con cuota" used={Math.min(rows.length, usage.usage?.jugadores_cuota ?? 0)} limit={limit} />
      )}
      {rows.length === 0 ? (
        <p className="text-sm text-[var(--ax-muted)]">Los jugadores del equipo con cuenta en AthlonX aparecen aquí.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--ax-line)] text-[11px] uppercase tracking-[.12em] text-[var(--ax-muted)]">
                {['Jugador', 'División', 'Cuota', 'Estado', 'Meses pendientes'].map((h) => (
                  <th key={h} className="py-3 pr-3 font-semibold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.user_id} className="border-b border-[var(--ax-line)] last:border-0">
                  <td className="py-3 pr-3">
                    <Link
                      href={`/perfil/${r.user_id}`}
                      className="group flex min-w-0 items-center gap-3 font-semibold text-[var(--ax-text)]"
                      title={`Ver el perfil de ${r.player_name}`}
                    >
                      <Avatar name={r.player_name} src={r.avatar_url} size={36} />
                      <span className="truncate decoration-[var(--ax-accent-text)] underline-offset-4 group-hover:underline">{r.player_name}</span>
                    </Link>
                  </td>
                  <td className="py-3 pr-3 text-[var(--ax-text-secondary)]">{r.division_name ?? '—'}</td>
                  <td className="py-3 pr-3 tabular-nums">{money(r.fee)}</td>
                  <td className="py-3 pr-3">
                    <div className="flex gap-1.5">
                      {(['pagado', 'pendiente', 'exento'] as const).map((s) => (
                        <Segment
                          key={s}
                          active={r.status === s}
                          label={s === 'pagado' ? 'Pagado' : s === 'pendiente' ? 'Pendiente' : 'Exento'}
                          onClick={() => r.status !== s && setStatus(r, s)}
                        />
                      ))}
                    </div>
                  </td>
                  <td className="py-3 pr-3 tabular-nums">{r.status === 'exento' ? '—' : r.pending_months}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  )
}
