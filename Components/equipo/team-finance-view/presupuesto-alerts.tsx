'use client'

import { Card, CardHeader } from '../../mi-equipo/ui'
import { Chip } from '../../organizacion/plan-ui/chip'
import { LockedFeature } from '../../organizacion/plan-ui/locked-feature'
import { Row } from './row'
import { Budget } from './types'

export type BudgetAlert = { b: Budget; l: Budget['team_budget_lines'][number]; s: number }

// Alertas de presupuesto: categorías que ya gastaron el 90 % o más de lo presupuestado (plan Élite).
export function PresupuestoAlerts({ alertsOn, alerts }: { alertsOn: boolean; alerts: BudgetAlert[] }) {
  return (
    <Card className="flex flex-col gap-3">
      <CardHeader id="alertas" title="Alertas de presupuesto" />
      {!alertsOn ? (
        <LockedFeature label="Aviso cuando un gasto supera lo presupuestado" plan="Élite" />
      ) : alerts.length === 0 ? (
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
