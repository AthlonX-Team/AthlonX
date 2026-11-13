import { cx } from '../../../../../mi-equipo/ui'
import { signed } from '../../../../../../lib/standings-print'
import { ResultPills } from '../../../result-pills'
import { TeamCrest } from '../../../team-crest'
import { adjustmentTone } from '../../../utils'
import type { StandingssectionVm } from '../../_hooks/standings-section-vm'

// Tabla de posiciones para escritorio y tablet: puntos, diferencia, ajustes y últimos resultados.
export function StandingsDesktopTable({ vm }: { vm: StandingssectionVm }) {
  const { current, scored, shownZone, hasAdjustments } = vm
  return (
    <table className="mt-5 hidden w-full table-fixed border-collapse text-sm md:table">
      <colgroup>
        <col className="w-10" />
        <col />
        <col className="w-9" />
        <col className="w-9" />
        <col className="w-9" />
        <col className="w-9" />
        <col className="w-11" />
        <col className="w-11" />
        <col className="w-[52px]" />
        {hasAdjustments && <col className="w-[52px]" />}
        <col className="w-[60px]" />
        <col className="w-24" />
      </colgroup>
      <thead>
        <tr className="text-[11px] font-semibold uppercase tracking-[.04em] text-[var(--ax-muted)]">
          <th scope="col" className="rounded-l-[10px] bg-[var(--ax-surface-sunken)] py-2.5 font-semibold">
            #
          </th>
          <th scope="col" className="bg-[var(--ax-surface-sunken)] py-2.5 text-left font-semibold">
            Equipo
          </th>
          {['PJ', 'G', 'E', 'P', scored[0], scored[1], 'Dif'].map((label) => (
            <th key={label} scope="col" className="bg-[var(--ax-surface-sunken)] py-2.5 font-semibold">
              {label}
            </th>
          ))}
          {hasAdjustments && (
            <th scope="col" title="Ajuste administrativo" className="bg-[var(--ax-surface-sunken)] py-2.5 font-semibold">
              Ajuste
            </th>
          )}
          <th scope="col" className="bg-[var(--ax-surface-sunken)] py-2.5 font-semibold text-[var(--ax-accent-text)]">
            Pts
          </th>
          <th scope="col" className="rounded-r-[10px] bg-[var(--ax-surface-sunken)] py-2.5 font-semibold">
            Últimos
          </th>
        </tr>
      </thead>
      <tbody>
        {current.rows.map((row, index) => {
          const qualified = index < shownZone
          const diff = row.pointsFor - row.pointsAgainst
          return [
            shownZone > 0 && index === shownZone && (
              <tr key="cut" aria-hidden="true">
                <td colSpan={hasAdjustments ? 12 : 11} className="py-1.5">
                  <span className="flex items-center gap-2.5">
                    <span className="h-px flex-1 border-t border-dashed border-[var(--ax-accent-line)]" />
                    <span className="text-[11px] font-semibold text-[var(--ax-accent-text)]">{current.zoneLabel}</span>
                  </span>
                </td>
              </tr>
            ),
            <tr key={row.team.id} className={cx(index > 0 && index !== shownZone && 'border-t border-[var(--ax-line)]')}>
              <td className="h-14">
                <span className="flex items-center gap-2.5">
                  <span aria-hidden="true" className={cx('h-6 w-[3px] rounded-sm', qualified && 'bg-[var(--ax-accent)]')} />
                  <span className={cx('text-[13px] font-bold tabular-nums', qualified ? 'text-[var(--ax-accent-text)]' : 'text-[var(--ax-muted)]')}>
                    {index + 1}
                  </span>
                </span>
              </td>
              <td>
                <span className="flex min-w-0 items-center gap-3">
                  <TeamCrest team={row.team} />
                  <span className="min-w-0">
                    <span className="block truncate font-semibold text-[var(--ax-text)]">{row.team.name}</span>
                  </span>
                </span>
              </td>
              {[row.played, row.wins, row.draws, row.losses].map((value, cell) => (
                <td key={cell} className="text-center tabular-nums text-[var(--ax-text-secondary)]">
                  {value}
                </td>
              ))}
              <td className="text-center tabular-nums text-[var(--ax-muted)]">{row.pointsFor}</td>
              <td className="text-center tabular-nums text-[var(--ax-muted)]">{row.pointsAgainst}</td>
              <td
                className={cx(
                  'text-center font-semibold tabular-nums',
                  diff > 0 ? 'text-[var(--ax-accent-text)]' : diff < 0 ? 'text-[var(--ax-danger-text)]' : 'text-[var(--ax-muted)]'
                )}
              >
                {signed(diff)}
              </td>
              {hasAdjustments && (
                <td className={cx('text-center font-semibold tabular-nums', adjustmentTone(row.adjustment))}>{row.adjustment ? signed(row.adjustment) : '—'}</td>
              )}
              <td className="bg-[var(--ax-accent-soft)] text-center text-base font-bold tabular-nums text-[var(--ax-text)]">
                {row.totalPoints < 0 ? `−${Math.abs(row.totalPoints)}` : row.totalPoints}
              </td>
              <td className="text-center">
                <ResultPills recent={row.recent} />
              </td>
            </tr>,
          ]
        })}
      </tbody>
    </table>
  )
}
