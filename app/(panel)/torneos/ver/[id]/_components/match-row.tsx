'use client'

import { Badge, cx } from '../../../../../../Components/mi-equipo/ui'
import { Match } from '../_lib/types'

export function formatSeconds(totalSeconds: number) {
  const value = Math.max(0, Math.floor(totalSeconds))
  return `${String(Math.floor(value / 60)).padStart(2, '0')}:${String(value % 60).padStart(2, '0')}`
}

export function MatchRow({ match, selected, onPreview }: { match: Match; selected: boolean; onPreview: () => void }) {
  const status = match.status === 'finished' ? 'Final' : match.status === 'live' ? 'En vivo' : match.status === 'cancelled' ? 'Cancelado' : 'Programado'
  return (
    <button
      type="button"
      onClick={onPreview}
      aria-pressed={selected}
      className={cx(
        'grid w-full cursor-pointer grid-cols-[48px_minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 rounded-[12px] px-2 py-2.5 text-left ' +
        'transition-colors duration-150 sm:grid-cols-[64px_minmax(0,1fr)_auto_minmax(0,1fr)_96px] sm:gap-3 sm:px-3',
        selected ? 'bg-[var(--ax-accent-soft)]' : 'hover:bg-[var(--ax-hover)]'
      )}
    >
      <span className="text-xs tabular-nums text-[var(--ax-muted)]">{match.scheduled_time?.slice(0, 5) || '--:--'}</span>
      <span className="truncate text-right text-[13px] font-semibold text-[var(--ax-text)] sm:text-sm">{match.local_team_name}</span>
      <span
        className={cx(
          'min-w-[58px] rounded-[8px] px-2 py-1 text-center text-[13px] font-bold tabular-nums',
          match.status === 'live'
            ? 'bg-[var(--ax-accent)] text-[var(--ax-on-accent)]'
            : match.status === 'scheduled'
              ? 'bg-[var(--ax-surface-sunken)] font-medium text-[var(--ax-muted)]'
              : 'bg-[var(--ax-surface-raised)] text-[var(--ax-text)]'
        )}
      >
        {match.status === 'scheduled' ? 'vs' : `${match.local_score} – ${match.visitor_score}`}
      </span>
      <span className="truncate text-[13px] font-semibold text-[var(--ax-text)] sm:text-sm">{match.visitor_team_name}</span>
      <span className="hidden justify-self-end sm:block">
        <Badge tone={match.status === 'live' ? 'success' : match.status === 'scheduled' ? 'neutral' : 'neutral'} dot={match.status === 'live'}>
          {status}
        </Badge>
      </span>
    </button>
  )
}

export function getFeaturedMatch(matches: Match[]) {
  return (
    matches.find((match) => match.status === 'live') ||
    [...matches]
      .filter((match) => match.status === 'finished')
      .sort((a, b) => b.date_number - a.date_number)
      .at(0) ||
    [...matches]
      .filter((match) => match.status === 'scheduled')
      .sort((a, b) => a.date_number - b.date_number)
      .at(0) ||
    null
  )
}
