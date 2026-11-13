import { cx } from '../../../../../mi-equipo/ui'
import { signed } from '../../../../../../lib/standings-print'
import { ResultPills } from '../../../result-pills'
import { TeamCrest } from '../../../team-crest'
import { adjustmentTone } from '../../../utils'
import type { StandingssectionVm } from '../../_hooks/standings-section-vm'

// Tabla compacta para móvil: una fila por equipo con posición, PJ, diferencia y puntos.
export function StandingsMobileList({ vm }: { vm: StandingssectionVm }) {
  const { current, shownZone } = vm
  return (
    <div className="mt-4 md:hidden">
      <div className="flex items-center rounded-[10px] bg-[var(--ax-surface-sunken)] py-2 text-[11px] font-semibold uppercase tracking-[.04em] text-[var(--ax-muted)]">
        <span className="w-7 text-center">#</span>
        <span className="flex-1">Equipo</span>
        <span className="w-[30px] text-center">PJ</span>
        <span className="w-11 text-center">Dif</span>
        <span className="w-12 text-center text-[var(--ax-accent-text)]">Pts</span>
      </div>
      {current.rows.map((row, index) => {
        const qualified = index < shownZone
        const diff = row.pointsFor - row.pointsAgainst
        return (
          <div key={row.team.id}>
            {shownZone > 0 && index === shownZone && (
              <div aria-hidden="true" className="flex items-center gap-2 py-1.5">
                <span className="h-px flex-1 border-t border-dashed border-[var(--ax-accent-line)]" />
                <span className="text-[11px] font-semibold text-[var(--ax-accent-text)]">{current.zoneLabel}</span>
              </div>
            )}
            <div className={cx('flex h-16 items-center', index > 0 && index !== shownZone && 'border-t border-[var(--ax-line)]')}>
              <span className="flex w-7 items-center gap-[7px]">
                <span aria-hidden="true" className={cx('h-6 w-[3px] rounded-sm', qualified && 'bg-[var(--ax-accent)]')} />
                <span className={cx('text-[13px] font-bold tabular-nums', qualified ? 'text-[var(--ax-accent-text)]' : 'text-[var(--ax-muted)]')}>{index + 1}</span>
              </span>
              <span className="flex min-w-0 flex-1 items-center gap-2.5">
                <TeamCrest team={row.team} />
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold text-[var(--ax-text)]">{row.team.name}</span>
                  <span className="mt-1 flex items-center gap-2">
                    <ResultPills recent={row.recent} size="sm" />
                    {row.adjustment !== 0 && (
                      <span className={cx('text-[11px] font-medium', adjustmentTone(row.adjustment))}>Ajuste {signed(row.adjustment)}</span>
                    )}
                  </span>
                </span>
              </span>
              <span className="w-[30px] text-center text-sm tabular-nums text-[var(--ax-text-secondary)]">{row.played}</span>
              <span
                className={cx(
                  'w-11 text-center text-[13px] font-semibold tabular-nums',
                  diff > 0 ? 'text-[var(--ax-accent-text)]' : diff < 0 ? 'text-[var(--ax-danger-text)]' : 'text-[var(--ax-muted)]'
                )}
              >
                {signed(diff)}
              </span>
              <span className="flex h-full w-12 items-center justify-center bg-[var(--ax-accent-soft)] text-base font-bold tabular-nums text-[var(--ax-text)]">
                {row.totalPoints < 0 ? `−${Math.abs(row.totalPoints)}` : row.totalPoints}
                {row.adjustment !== 0 && <span className={cx('text-[13px]', adjustmentTone(row.adjustment))}>*</span>}
              </span>
            </div>
          </div>
        )
      })}
    </div>
  )
}
