'use client'

import { Card, CardHeader, EmptyState } from '../../mi-equipo/ui'
import { ClipboardList } from 'lucide-react'
import type { StatResult, StatTest } from '../../../lib/stat-scoring'

// Tabla de tests del jugador: último valor, fecha y cambio contra el resultado anterior.
export function FichaResults({ tests, latest, previous }: { tests: StatTest[]; latest: Map<string, StatResult>; previous: Map<string, StatResult> }) {
  const rows = tests.filter((test) => latest.has(test.id))
  return (
    <Card labelledBy="ficha-resultados" className="space-y-3">
      <CardHeader id="ficha-resultados" title="Resultados de tests" />
      {rows.length === 0 ? (
        <EmptyState icon={ClipboardList} title="Sin resultados" description="Cuando el entrenador o staff registre un test, aparecerá aquí." />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--ax-line)] text-[11px] uppercase tracking-[.12em] text-[var(--ax-muted)]">
                <th className="py-3 pr-3 font-semibold">Test</th>
                <th className="py-3 pr-3 font-semibold">Atributo</th>
                <th className="py-3 pr-3 font-semibold">Último valor</th>
                <th className="py-3 pr-3 font-semibold">Fecha</th>
                <th className="py-3 pr-3 font-semibold">Cambio</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((test) => {
                const result = latest.get(test.id)!
                const before = previous.get(test.id)
                return (
                  <tr key={test.id} className="border-b border-[var(--ax-line)] last:border-0">
                    <td className="py-3 pr-3 font-semibold">{test.nombre}</td>
                    <td className="py-3 pr-3 text-[var(--ax-text-secondary)]">{test.atributo}</td>
                    <td className="py-3 pr-3 tabular-nums">{`${result.valor} ${test.unidad}`}</td>
                    <td className="py-3 pr-3 tabular-nums">{result.fecha}</td>
                    <td className="py-3 pr-3 tabular-nums">{before ? changeLabel(result.valor - before.valor, test) : '—'}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  )
}

// Texto del cambio con signo. Verde si mejoró según el sentido del test, rojo si empeoró.
function changeLabel(delta: number, test: StatTest) {
  const sign = delta > 0 ? '+' : ''
  const improved = test.mejor_si === 'mayor' ? delta > 0 : delta < 0
  const tone = delta === 0 ? '' : improved ? 'text-[var(--ax-accent-text)]' : 'text-[var(--ax-danger-text)]'
  return <span className={tone}>{`${sign}${Number(delta.toFixed(3))} ${test.unidad}`}</span>
}
