'use client'

import { Card, CardHeader } from '../../mi-equipo/ui'
import { Chip } from '../../organizacion/plan-ui/chip'
import { Row } from './row'
import { Budget } from './types'

export type BudgetAlert = { b: Budget; l: Budget['team_budget_lines'][number]; s: number }

// Alertas de presupuesto: categorías que ya gastaron el 90 % o más de lo presupuestado. Solo si el plan las incluye.
export function PresupuestoAlerts({ alertsOn, alerts }: { alertsOn: boolean; alerts: BudgetAlert[] }) {
  if (!alertsOn) return null
  return (
    <Card className="flex flex-col gap-3">
      <CardHeader id="alertas" title="Alertas de presupuesto" />
      {alerts.length === 0 ? (
        <p className="text-sm text-[var(--ax-muted)]">Ninguna categoría pasa del 90 % de su presupuesto.</p>
      ) : (
        alerts.map(({ b, l, s }) => (
          <Row
            key={`${b.id}-${l.category}`}
            title={`${l.category} llegó al ${Math.round((100 * s) / Number(l.amount))} % del presupuesto`}
            sub={b.name}
            chip={<Chip tone="orange">Alerta</Chip>}
          />
        ))
      )}
    </Card>
  )
}
