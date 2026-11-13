import { Card, cx } from '../../../../../mi-equipo/ui'
import { signed } from '../../../../../../lib/standings-print'
import { TeamCrest } from '../../../team-crest'
import type { StandingssectionVm } from '../../_hooks/standings-section-vm'

// Último ajuste de puntos de la división; al pulsar la tarjeta baja al historial completo.
export function StandingsAdjustmentsCard({ vm }: { vm: StandingssectionVm }) {
  const { current, historyRef } = vm
  const hasAdjustments = current.adjustments.length > 0
  const scrollToHistory = () => historyRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  return (
    <Card
      labelledBy="adjustments-title"
      className={cx(hasAdjustments && 'cursor-pointer transition-[border-color] hover:border-[var(--ax-accent-text)]')}
      onClick={() => hasAdjustments && scrollToHistory()}
      role={hasAdjustments ? 'button' : undefined}
      tabIndex={hasAdjustments ? 0 : undefined}
      onKeyDown={(event) => hasAdjustments && (event.key === 'Enter' || event.key === ' ') && scrollToHistory()}
    >
      <h2 id="adjustments-title" className="font-display text-[26px] uppercase leading-none tracking-[.02em] text-[var(--ax-text)]">
        Ajustes de puntos
      </h2>
      <p className="mt-1.5 text-[13px] text-[var(--ax-muted)]">
        {hasAdjustments ? 'Último ajuste · Presiona para ver el historial completo.' : 'Se suman o restan a la tabla y quedan en el historial.'}
      </p>
      <div className="mt-4 space-y-2">
        {hasAdjustments ? (
          current.adjustments.slice(0, 1).map((item) => {
            const team = current.rows.find((row) => row.team.name === item.team)?.team
            return (
              <div key={item.team} className="flex items-center gap-3 rounded-[10px] bg-[var(--ax-surface-raised)] p-3">
                {team && <TeamCrest team={team} />}
                <div className="min-w-0">
                  <p className={cx('truncate text-sm font-semibold', item.amount < 0 ? 'text-[var(--ax-danger-text)]' : 'text-[var(--ax-accent-text)]')}>
                    {item.team} · {signed(item.amount)}
                  </p>
                  {item.reason && <p className="mt-0.5 text-xs text-[var(--ax-muted)]">{item.reason}</p>}
                </div>
              </div>
            )
          })
        ) : (
          <p className="rounded-[10px] bg-[var(--ax-surface-raised)] p-3 text-[13px] text-[var(--ax-muted)]">Sin ajustes en esta división.</p>
        )}
      </div>
    </Card>
  )
}
