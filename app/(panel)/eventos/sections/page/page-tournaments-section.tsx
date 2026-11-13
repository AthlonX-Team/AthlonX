'use client'

import { ChevronDown, Trophy, X } from 'lucide-react'
import { Button, EmptyState, Notice } from '../../../../../Components/mi-equipo/ui'
import { EventCard } from '../../../../../Components/eventos/event-cards'
import { PAGE_SIZE } from '../../_hooks/use-page-state'
import type { PageVm } from '../../_hooks/page-vm'

// Lista de torneos de la página: búsqueda, estado vacío y botón para ver más.
export function PageTournamentsSection({ vm }: { vm: PageVm }) {
  const { query, discipline, status, error, loading, isOrganization, statusTournaments, shownTournaments, labelFor, canEdit, setQuery, setStatus, setDiscipline, setVisibleCount } = vm
  return (
<section aria-labelledby="event-tournaments" className="space-y-4">
  <div className="flex items-end justify-between gap-3">
    <h2 id="event-tournaments" className="font-display text-[28px] uppercase leading-none tracking-[.02em] text-[var(--ax-text)] sm:text-[32px]">
      Torneos
    </h2>
    {!loading && statusTournaments.length > 0 && (
      <span className="text-[13px] text-[var(--ax-muted)]">
        Mostrando {shownTournaments.length} de {statusTournaments.length}
      </span>
    )}
  </div>
  {loading ? (
    <div aria-hidden="true" className="grid gap-4 md:grid-cols-2">
      {[0, 1].map((index) => (
        <div key={index} className="h-[220px] animate-pulse rounded-[20px] border border-[var(--ax-line)] bg-[var(--ax-surface)]" />
      ))}
    </div>
  ) : !statusTournaments.length ? (
    !error && (
      <EmptyState
        icon={Trophy}
        title="No hay torneos"
        description={
          query || discipline !== 'all' || status !== 'all'
            ? 'No hay torneos que coincidan con la búsqueda o los filtros.'
            : isOrganization
              ? 'Esta organización todavía no ha creado torneos ni participado con sus equipos.'
              : 'Todavía no hay torneos para mostrar.'
        }
        action={
          query || discipline !== 'all' || status !== 'all' ? (
            <Button
              size="sm"
              onClick={() => {
                setQuery('')
                setStatus('all')
                setDiscipline('all')
              }}
            >
              Quitar filtros
            </Button>
          ) : undefined
        }
      />
    )
  ) : (
    <>
      <div className="grid gap-4 md:grid-cols-2">
        {shownTournaments.map((tournament) => (
          <EventCard key={tournament.id} tournament={tournament} label={labelFor(tournament)} canEdit={canEdit(tournament)} />
        ))}
      </div>
      {shownTournaments.length < statusTournaments.length && (
        <Button onClick={() => setVisibleCount((current) => current + PAGE_SIZE)} className="w-full">
          Ver más torneos
          <ChevronDown size={16} aria-hidden="true" />
        </Button>
      )}
    </>
  )}
</section>
  )
}
