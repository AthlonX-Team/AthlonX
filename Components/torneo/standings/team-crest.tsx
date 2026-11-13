'use client'

import { cx } from '../../mi-equipo/ui'
import { initialsOf } from '../../../lib/standings-print'
import { StandingsTeam } from './types'

export function TeamCrest({ team, size = 32 }: { team: StandingsTeam; size?: 32 | 28 }) {
  return (
    <span
      className={cx(
        'flex shrink-0 items-center justify-center overflow-hidden rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface-raised)] font-bold text-[var(--ax-text)]',
        size === 28 ? 'h-7 w-7 text-[10px]' : 'h-8 w-8 text-xs'
      )}
    >
      {team.logo_url ? <img src={team.logo_url} alt="" className="h-full w-full object-cover" /> : initialsOf(team.name)}
    </span>
  )
}
