'use client'

import { Button, ButtonLink, Card, CardHeader } from '../../mi-equipo/ui'
import { Chip } from '../../organizacion/plan-ui/chip'
import { money, openFile, shortDate, Movement } from '../finance-shared'
import { Row } from './row'
import { useFinanceHref } from './use-finance-href'

// Últimos cinco movimientos de la temporada, con su quién lo registró y el comprobante si existe.
export function ResumenMovementsCard({ seasonMovs, names }: { seasonMovs: Movement[]; names: Record<string, string> }) {
  const financeHref = useFinanceHref()
  return (
      <Card className="flex flex-col gap-3">
        <CardHeader id="ultimos" title="Últimos movimientos" />
        {seasonMovs.length === 0 && <p className="text-sm text-[var(--ax-muted)]">Todavía no hay movimientos.</p>}
        {seasonMovs.slice(0, 5).map((m) => (
          <Row
            key={m.id}
            title={m.concept}
            sub={`${shortDate(m.occurred_on)} · ${m.category ?? 'Transferencia'} · Registró ${names[m.created_by ?? ''] ?? '—'}`}
            chip={
              <Chip tone={m.kind === 'ingreso' ? 'accent' : m.kind === 'gasto' ? 'orange' : 'blue'}>
                {m.kind === 'ingreso' ? 'Ingreso' : m.kind === 'gasto' ? 'Gasto' : 'Transferencia'}
              </Chip>
            }
            right={
              <>
                <span className="text-[13px] font-semibold tabular-nums text-[var(--ax-text)]">
                  {m.kind === 'gasto' ? '−' : m.kind === 'ingreso' ? '+' : ''}
                  {money(m.amount)}
                </span>
                {m.receipt_path && (
                  <Button size="sm" variant="secondary" onClick={() => void openFile(m.receipt_path!)}>
                    Comprobante
                  </Button>
                )}
              </>
            }
          />
        ))}
        <div>
          <ButtonLink href={financeHref('movimientos')} variant="secondary">
            Ver todos los movimientos
          </ButtonLink>
        </div>
      </Card>
  )
}
