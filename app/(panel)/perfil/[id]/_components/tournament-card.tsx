'use client'

import Link from 'next/link'
import { ArrowUpRight, CalendarDays, Trophy } from 'lucide-react'
import { Tournament } from './types'
import { formatDateRange, initialsOf, statusNames } from './utils'

export function TournamentCard({ tournament }: { tournament: Tournament }) {
  const status = statusNames[tournament.status ?? ''] ?? null
  const participation = tournament.created_by_profile ? 'Creado por esta persona' : tournament.status === 'finished' ? 'Participó con su equipo' : 'Participará con su equipo'
  const meta = [tournament.season ? `Temporada ${tournament.season}` : null, tournament.discipline_name, tournament.modality?.name].filter(Boolean).join(' · ')

  return (
    <Link
      href={`/torneos/ver/${tournament.id}`}
      className="group flex flex-col gap-4 rounded-[24px] border border-[var(--ax-line)] bg-[var(--ax-surface)] p-7 transition hover:-translate-y-0.5 hover:border-[var(--ax-accent-text)]/60"
    >
      {/* Imagen del torneo con formato de foto de perfil; la resolución definitiva se decidirá con el diseño de torneos. */}
      <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-[20px] bg-[var(--ax-surface-raised)] font-display text-3xl font-bold text-[var(--ax-accent-text)]">
        {tournament.cover_url ? <img src={tournament.cover_url} alt={`Imagen de ${tournament.name}`} className="h-full w-full object-cover" /> : initialsOf(tournament.name)}
      </div>
      {status && (
        <span
          className={[
            'w-fit rounded-full px-3 py-1 text-xs font-bold uppercase tracking-[.1em]',
            tournament.status === 'in_progress' ? 'bg-[var(--ax-accent)] text-[var(--ax-on-accent)]' : 'border border-[var(--ax-line)] text-[var(--ax-text)]',
          ].join(' ')}
        >
          {status}
        </span>
      )}
      <h3 className="font-display text-3xl font-bold uppercase leading-tight">{tournament.name}</h3>
      {meta && <p className="text-sm text-[var(--ax-muted)]">{meta}</p>}
      <div className="space-y-2 text-sm">
        <p className="flex items-center gap-2 font-semibold">
          <CalendarDays size={16} className="text-[var(--ax-accent-text)]" />
          {formatDateRange(tournament.start_date, tournament.end_date)}
        </p>
        <p className="flex items-center gap-2 text-[var(--ax-accent-text)]">
          <Trophy size={16} />
          {participation}
        </p>
      </div>
      <span className={[
        'mt-auto inline-flex w-fit items-center gap-2 rounded-full border border-[var(--ax-line)] px-5 py-2.5 text-sm',
        'font-semibold transition group-hover:border-[var(--ax-accent-text)]',
      ].join(' ')}>
        Ver evento
        <ArrowUpRight size={16} />
      </span>
    </Link>
  )
}
