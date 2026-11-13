'use client'

import { ClipboardList } from 'lucide-react'
import { Card, CardHeader, EmptyState } from '../../mi-equipo/ui'
import type { LoadSummary } from './types'

// Resumen de carga del equipo: promedio general y de cada persona (solo encuestas fijas, Pro).
export function TeamSummary({ load }: { load: LoadSummary }) {
  return (
    <Card>
      <CardHeader id="resumen-carga" title="Resumen de carga" subtitle="Promedio de las encuestas fijas (escala 0–10)." />
      <div className="mt-4 grid gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.12em] text-[var(--ax-muted)]">Promedio del equipo</p>
          <p className="font-display text-5xl font-black text-[var(--ax-text)]">{load.team_average ?? '—'}</p>
        </div>
        {load.athletes.length === 0 ? (
          <EmptyState icon={ClipboardList} title="Sin respuestas todavía" description="El resumen aparece cuando los atletas respondan encuestas fijas." />
        ) : (
          <ul className="grid gap-2">
            {load.athletes.map((a) => (
              <li key={a.athlete_id} className="flex flex-wrap items-center gap-3 rounded-[12px] border border-[var(--ax-line)] bg-[var(--ax-surface)] p-3">
                <span className="min-w-0 flex-1 text-sm font-semibold text-[var(--ax-text)]">{a.name}</span>
                <span className="text-sm text-[var(--ax-text-secondary)]">
                  Promedio: <span className="font-semibold text-[var(--ax-text)]">{a.average ?? '—'}</span>
                </span>
                <span className="text-sm text-[var(--ax-muted)]">Respuestas: {a.responses}</span>
                <span className="text-sm text-[var(--ax-muted)]">Última: {a.last_value ?? '—'}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Card>
  )
}
