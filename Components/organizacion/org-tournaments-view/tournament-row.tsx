'use client'

import Link from 'next/link'
import { Chip } from '../plan-ui/chip';
import { OrgTournament } from './types';
import { formatLabels, statusLabels } from './utils';

export function TournamentRow({ tournament }: { tournament: OrgTournament }) {
  return (
    <Link href={`/torneos/ver/${tournament.tournament_id}`} className="flex flex-col gap-2 border-t border-[var(--ax-line)] pt-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-[var(--ax-text)]">{tournament.tournament_name}</p>
        <p className="text-xs text-[var(--ax-muted)]">{[tournament.discipline, `${tournament.teams} ${tournament.teams === 1 ? 'equipo' : 'equipos'}`, tournament.competition_format ? formatLabels[tournament.competition_format] : null].filter(Boolean).join(' · ')}</p>
      </div>
      <div className="flex items-center gap-2.5">
        <Chip tone={tournament.is_quick ? 'orange' : 'accent'}>{tournament.is_quick ? 'Rápido' : 'Oficial'}</Chip>
        <span className="text-[13px] text-[var(--ax-muted)]">{statusLabels[tournament.status] ?? tournament.status}</span>
      </div>
    </Link>
  )
}

// Torneos de la cuenta de organización (diseño de Figma: Org · Free/Pro/Élite · Torneos).
