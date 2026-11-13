'use client'

import { ChevronRight, Clock } from 'lucide-react'
import Link from 'next/link'
import { Badge } from './ui'
import { Jornada, actionLabel, formatDeadline, shortDay, shortMonth, statusTones } from './team-callups-helpers'

export function JornadaCard({ jornada }: { jornada: Jornada }) {
  const date = jornada.calendarDate ? new Date(`${jornada.calendarDate}T12:00:00`) : null
  const statuses = jornada.divisions.map((division) => division.status)
  const sent = statuses.filter((status) => status === 'Enviada').length
  const closed = jornada.deadline ? jornada.deadline.getTime() <= Date.now() : false
  return (
    <article className="rounded-[14px] border border-[var(--ax-line)] bg-[var(--ax-surface-sunken)] p-4">
      <div className="flex items-start gap-3.5">
        <div className="flex w-[52px] shrink-0 flex-col items-center rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface)] py-2">
          {date ? (
            <>
              <span className="text-[11px] font-bold uppercase tracking-[.06em] text-[var(--ax-muted)]">{shortDay(date)}</span>
              <span className="font-display text-[28px] leading-[30px] text-[var(--ax-text)]">{date.getDate()}</span>
              <span className="text-[11px] font-bold uppercase tracking-[.06em] text-[var(--ax-muted)]">{shortMonth(date)}</span>
            </>
          ) : (
            <span className="py-3 text-[11px] font-bold uppercase text-[var(--ax-muted)]">Por definir</span>
          )}
        </div>
        <div className="min-w-0 flex-1 space-y-1">
          <p className="text-[15px] font-semibold text-[var(--ax-text)]">Fecha {jornada.dateNumber}</p>
          <p className="truncate text-[13px] text-[var(--ax-muted)]">{jornada.tournamentName}</p>
          {jornada.deadline && (
            <p className="flex items-center gap-1.5 text-[13px] text-[var(--ax-muted)]">
              <Clock size={13} aria-hidden="true" />
              {closed ? 'Cerró' : 'Cierra'} {formatDeadline(jornada.deadline)}
            </p>
          )}
        </div>
      </div>
      {jornada.divisions.length > 0 && (
        <ul className="mt-3.5 space-y-2 border-t border-[var(--ax-line)] pt-3">
          {jornada.divisions.map((division) => (
            <li key={division.id} className="flex items-center justify-between gap-2">
              <span className="truncate text-[13px] font-medium text-[var(--ax-text-secondary)]">{division.name}</span>
              <Badge tone={statusTones[division.status] || 'neutral'}>{division.status}</Badge>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-3.5 flex items-center justify-between gap-3">
        <span className="text-xs text-[var(--ax-muted)]">
          {sent} de {jornada.divisions.length} enviadas
        </span>
        <Link href={jornada.href} className="inline-flex items-center gap-1 text-[13px] font-semibold text-[var(--ax-accent-text)] hover:underline">
          {actionLabel(statuses)}
          <ChevronRight size={16} aria-hidden="true" />
        </Link>
      </div>
    </article>
  )
}
