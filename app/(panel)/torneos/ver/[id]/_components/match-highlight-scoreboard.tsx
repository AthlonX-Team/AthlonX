'use client'

import { Badge, cx, initialsOf } from '../../../../../../Components/mi-equipo/ui'
import { PhaseBar } from '../../../../../../Components/match-clock-ui'
import type { MatchHighlightVm } from '../_hooks/match-highlight-vm'
import type { Match } from '../_lib/types'

// Encabezado del partido: fecha, estado, escudos y marcador.
export function MatchScoreboard({ vm, match }: { vm: MatchHighlightVm; match: Match }) {
  const { live, status, steps, sides, localScore, visitorScore, clockLabel, stoppageSeconds, stoppageTimer, shootoutScore } = vm
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ax-muted)]">
        <span>
          Fecha {match.date_number}
          {match.division_name ? ` · ${match.division_name}` : ''}
          {match.scheduled_time ? ` · ${match.scheduled_time.slice(0, 5)}` : ''}
          {match.court_number ? ` · Cancha ${match.court_number}` : ''}
        </span>
        <Badge tone={live ? 'success' : match.status === 'finished' ? 'neutral' : 'warning'}>{status}</Badge>
      </div>
      {steps && <PhaseBar steps={steps} />}
      <div className="mt-5 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 sm:gap-6">
        {sides.map((side, index) => (
          <div
            key={side.id}
            className={cx('flex min-w-0 flex-col items-center gap-2 text-center sm:flex-row sm:gap-4', index === 0 ? 'sm:flex-row-reverse sm:text-right' : 'sm:text-left', index === 1 && 'order-3')}
          >
            <span
              className={cx(
                'flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-[14px] border border-[var(--ax-line)] bg-[var(--ax-surface-raised)]',
                'text-sm font-bold text-[var(--ax-text)] sm:h-16 sm:w-16'
              )}
            >
              {side.logo ? <img src={side.logo} alt="" className="h-full w-full object-cover" /> : initialsOf(side.name || 'Equipo')}
            </span>
            <div className="min-w-0">
              <p className="line-clamp-2 font-display text-lg uppercase leading-5 tracking-[.02em] text-[var(--ax-text)] sm:text-[30px] sm:leading-8">{side.name || 'Por definir'}</p>
              <p className="mt-0.5 hidden text-[13px] text-[var(--ax-muted)] sm:block">{side.role}</p>
            </div>
          </div>
        ))}
        <div className="order-2 flex flex-col items-center gap-2">
          <p className="font-display text-[48px] leading-none tracking-[.02em] text-[var(--ax-text)] tabular-nums sm:text-[76px]">
            {match.status === 'scheduled' ? 'VS' : `${localScore} – ${visitorScore}`}
          </p>
          <span
            className={cx(
              'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold sm:text-[13px]',
              live && !match.is_paused ? 'bg-[var(--ax-accent-soft)] text-[var(--ax-accent-text)]' : 'bg-[var(--ax-surface-raised)] text-[var(--ax-text-secondary)]'
            )}
          >
            {live && !match.is_paused && <span aria-hidden="true" className="h-1.5 w-1.5 animate-pulse rounded-full bg-current" />}
            {clockLabel}
            {stoppageSeconds > 0 && live && <span className="text-[var(--ax-danger-text)]">{stoppageTimer}</span>}
          </span>
          {shootoutScore && <span className="text-xs font-semibold text-[var(--ax-warning-text)]">Penales {shootoutScore}</span>}
        </div>
      </div>
    </>
  )
}
