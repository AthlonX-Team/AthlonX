'use client'

import { CalendarPlus, ChevronDown, Trophy, X } from 'lucide-react';
import { EventCard } from '../../../../../Components/eventos/event-cards';
import { DraftRow } from '../../../../../Components/eventos/draft-row';
import { Button, Card, CardHeader, EmptyState, Notice, PageHeader, SearchField, Segment, Select } from '../../../../../Components/mi-equipo/ui';
import { OrganizationEventsPanel } from '../../../../../Components/organization-events-panel/organization-events-panel/organization-events-panel';
import { TeamTournamentsCard } from '../../../../../Components/equipo/team-plan/team-tournaments-card';
import { PAGE_SIZE, statusSegments } from '../../_hooks/use-page-state';
import type { PageVm } from '../../_hooks/page-vm';

export function PageBlock1({ vm }: { vm: PageVm }) {
  const { tournaments, disciplines, query, setQuery, status, setStatus, discipline, setDiscipline, currentUserId, organizationId, sourceTeamId, activeContext, loading, error, creating, setCreating, setVisibleCount, loadEvents, deleteDraft, nonDraftTournaments, statusTournaments, shownTournaments, draftTournaments, canCreate, isOrganization, labelFor, canEdit } = vm
  return (
    <>
      <div className="mx-auto max-w-[1184px] space-y-5 px-4 pb-16 pt-5 sm:space-y-6 sm:px-8 sm:pt-8 lg:px-10">
            <PageHeader
              title="Eventos"
              description={isOrganization ? 'Torneos que organiza tu organización y aquellos en los que participan sus equipos.' : 'Explora los torneos de AthlonX, desde los más recientes hasta los más antiguos.'}
              actions={canCreate && <Button variant="primary" icon={CalendarPlus} aria-expanded={creating} onClick={() => setCreating((current) => !current)} className="w-full sm:w-auto">Crear evento</Button>}
            />
      
            {sourceTeamId && !organizationId && <TeamTournamentsCard teamId={sourceTeamId} />}
      
            {canCreate && creating && <OrganizationEventsPanel organizationId={organizationId || undefined} sourceTeamId={sourceTeamId || undefined} disciplines={disciplines} onClose={() => setCreating(false)} onCreated={() => void loadEvents(currentUserId, activeContext)} />}
      
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
              <SearchField value={query} onChange={setQuery} placeholder="Nombre, código o sede" label="Buscar torneo" className="lg:w-[300px] lg:shrink-0" />
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between lg:flex-1">
                <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0 sm:pb-0" aria-label="Estado del torneo">
                  {statusSegments.map(({ value, label }) => <Segment key={value} active={status === value} label={label} count={value === 'all' ? nonDraftTournaments.length : nonDraftTournaments.filter((tournament) => tournament.status === value).length} onClick={() => setStatus(value)} />)}
                </div>
                <div className="sm:w-[210px] sm:shrink-0"><Select label="Disciplina" hideLabel value={discipline} onChange={setDiscipline} options={[{ value: 'all', label: 'Todas las disciplinas' }, ...disciplines.map((item) => ({ value: item.id, label: item.name }))]} /></div>
              </div>
            </div>
      
            {error && <Notice tone="danger" icon={X}>{error}</Notice>}
      
            {canCreate && draftTournaments.length > 0 && <Card labelledBy="event-drafts" className="space-y-2">
              <CardHeader id="event-drafts" title="Borradores" subtitle="Solo tú los ves. Complétalos para publicarlos." />
              <ul>{draftTournaments.map((tournament) => <DraftRow key={tournament.id} tournament={tournament} label={labelFor(tournament)} onDelete={(password) => deleteDraft(tournament, password)} />)}</ul>
            </Card>}
      
            <section aria-labelledby="event-tournaments" className="space-y-4">
              <div className="flex items-end justify-between gap-3">
                <h2 id="event-tournaments" className="font-display text-[28px] uppercase leading-none tracking-[.02em] text-[var(--ax-text)] sm:text-[32px]">Torneos</h2>
                {!loading && statusTournaments.length > 0 && <span className="text-[13px] text-[var(--ax-muted)]">Mostrando {shownTournaments.length} de {statusTournaments.length}</span>}
              </div>
              {loading ? <div aria-hidden="true" className="grid gap-4 md:grid-cols-2">{[0, 1].map((index) => <div key={index} className="h-[220px] animate-pulse rounded-[20px] border border-[var(--ax-line)] bg-[var(--ax-surface)]" />)}</div>
                : !statusTournaments.length ? !error && <EmptyState icon={Trophy} title="No hay torneos" description={query || discipline !== 'all' || status !== 'all' ? 'No hay torneos que coincidan con la búsqueda o los filtros.' : isOrganization ? 'Esta organización todavía no ha creado torneos ni participado con sus equipos.' : 'Todavía no hay torneos para mostrar.'} action={(query || discipline !== 'all' || status !== 'all') ? <Button size="sm" onClick={() => { setQuery(''); setStatus('all'); setDiscipline('all') }}>Quitar filtros</Button> : undefined} />
                : <>
                  <div className="grid gap-4 md:grid-cols-2">{shownTournaments.map((tournament) => <EventCard key={tournament.id} tournament={tournament} label={labelFor(tournament)} canEdit={canEdit(tournament)} />)}</div>
                  {shownTournaments.length < statusTournaments.length && <Button onClick={() => setVisibleCount((current) => current + PAGE_SIZE)} className="w-full">Ver más torneos<ChevronDown size={16} aria-hidden="true" /></Button>}
                </>}
            </section>
          </div>
    </>
  )
}
