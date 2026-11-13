'use client'

import Link from 'next/link';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { ContactRow } from '../../_components/contact-row';
import { Datum } from '../../../../_components/datum';
import { EmptyState } from '../../../../_components/empty-state';
import { HierarchySection } from '../../_components/hierarchy-section';
import { SectionTitle } from '../../../../_components/section-title';
import { SocialRow } from '../../_components/social-row';
import { Stat } from '../../../../_components/stat';
import { TournamentCard } from '../../_components/tournament-card';
import { TournamentFilter } from '../../_components/types';
import { filterLabels } from '../../_components/utils';
import type { PageVm } from '../../_hooks/page-vm';

export function PageBlock1({ vm }: { vm: PageVm }) {
  const { router, tournamentFilter, setTournamentFilter, watermark, featuredTeams, organization, disciplines, modalities, teams, tournaments, typeLabel, disciplineNames, stats, visibleTournaments, initials, organizationData, socialRows, contactRows, supervised, parents } = vm
  return (
    <>
      <div className="mx-auto max-w-[1280px] space-y-8 px-5 py-8 lg:px-10">
              <button type="button" onClick={() => router.back()} className="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-[var(--ax-muted)] transition hover:text-[var(--ax-accent-text)]"><ArrowLeft size={18} />Volver a la búsqueda</button>
      
              {/* Encabezado */}
              <section className="relative overflow-hidden rounded-[28px] border border-[var(--ax-line)] bg-[var(--ax-surface)] px-6 pb-10 pt-12 sm:px-12">
                {watermark && <span aria-hidden="true" className="pointer-events-none absolute -right-6 top-8 font-display text-[220px] font-bold uppercase leading-none text-[var(--ax-watermark)] sm:text-[320px]">{watermark}</span>}
                <div aria-hidden="true" className="absolute -left-16 bottom-16 h-2 w-[120%] -rotate-[9deg] bg-[var(--ax-accent)]" />
                <div className="relative flex flex-col gap-8 md:flex-row md:items-center">
                  <div className={`flex h-36 w-36 shrink-0 items-center justify-center overflow-hidden rounded-[32px] text-[var(--ax-on-accent)] ${organization.logo_url ? '' : 'bg-[var(--ax-accent)]'}`}>
                    {organization.logo_url ? <img src={organization.logo_url} alt={organization.name} className="h-full w-full object-cover" /> : <span className="font-display text-6xl font-bold">{initials}</span>}
                  </div>
                  <div className="min-w-0 flex-1 space-y-4">
                    <p className="font-heading text-sm font-semibold uppercase tracking-[.22em] text-[var(--ax-accent-text)]">{[typeLabel, disciplineNames].filter(Boolean).join(' · ')}</p>
                    <h1 className="font-display text-4xl font-bold uppercase leading-[0.95] sm:text-6xl lg:text-[80px]">{organization.name}</h1>
                    {organization.description && <p className="max-w-3xl text-lg leading-8 text-[var(--ax-muted)]">{organization.description}</p>}
                    <div className="flex flex-wrap gap-2.5">
                      {[organization.city, organization.country, organization.athlonx_code].filter(Boolean).map((item) => <span key={item} className="rounded-full border border-[var(--ax-line)] px-4 py-2 text-sm font-medium">{item}</span>)}
                    </div>
                    <div className="flex flex-wrap gap-3 pt-2">
                      <a href="#torneos" className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[var(--ax-line)] px-7 py-4 text-base font-semibold transition hover:border-[var(--ax-accent-text)] hover:text-[var(--ax-accent-text)]">Ver torneos<ArrowUpRight size={18} /></a>
                    </div>
                  </div>
                </div>
              </section>
      
              {/* Estadísticas: solo se muestran los valores mayores que 0 */}
              {stats.length > 0 && (
                <section className="grid gap-5 sm:grid-cols-2 md:grid-cols-3">
                  {stats.map((stat) => <Stat key={stat.label} value={stat.value} label={stat.label} />)}
                </section>
              )}
      
              {/* Información */}
              <section className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
                <div className="space-y-6 rounded-[28px] border border-[var(--ax-line)] bg-[var(--ax-surface)] p-8 sm:p-10">
                  <h2 className="font-heading text-5xl font-semibold uppercase leading-none">Sobre la organización</h2>
                  <p className="text-lg leading-8 text-[var(--ax-muted)]">{organization.description || 'Esta organización todavía no ha publicado una descripción institucional.'}</p>
                  {organizationData.length > 0 && (
                    <div className="grid gap-4 sm:grid-cols-2">
                      {organizationData.map((item) => <Datum key={item.label} label={item.label} value={item.value} />)}
                    </div>
                  )}
                </div>
                <div className="space-y-6">
                  <div className="space-y-4 rounded-[28px] border border-[var(--ax-line)] bg-[var(--ax-surface)] p-8">
                    <h2 className="font-heading text-3xl font-semibold uppercase">Disciplinas</h2>
                    {disciplines.length > 0 && <div className="flex flex-wrap gap-2">{disciplines.map((item) => <span key={item.id} className="rounded-full bg-[var(--ax-accent)] px-4 py-2 text-sm font-bold text-[var(--ax-on-accent)]">{item.name}</span>)}</div>}
                    {modalities.length > 0 && (
                      <>
                        <p className="pt-2 font-heading text-sm font-semibold uppercase tracking-[.2em] text-[var(--ax-muted)]">Modalidades</p>
                        <div className="flex flex-wrap gap-2">{modalities.map((item) => <span key={item.id} className="rounded-full border border-[var(--ax-line)] px-4 py-2 text-sm font-medium">{item.name}</span>)}</div>
                      </>
                    )}
                    {disciplines.length === 0 && modalities.length === 0 && <span className="text-sm text-[var(--ax-muted)]">No hay disciplinas publicadas.</span>}
                  </div>
                  <div className="space-y-1 rounded-[28px] border border-[var(--ax-line)] bg-[var(--ax-surface)] p-8">
                    <h2 className="mb-3 font-heading text-3xl font-semibold uppercase">Contacto</h2>
                    {contactRows.map((row) => <ContactRow key={row.label} icon={row.icon} label={row.label} value={row.value} href={row.href} />)}
                    {socialRows.map((row) => <SocialRow key={row.label} label={row.label} Icon={row.Icon} href={row.href} />)}
                    {contactRows.length === 0 && socialRows.length === 0 && <p className="text-sm text-[var(--ax-muted)]">Esta organización no ha publicado canales de contacto.</p>}
                  </div>
                </div>
              </section>
      
              {/* Equipos afiliados: 3 equipos al azar */}
              {teams.length > 0 && (
                <section className="space-y-6">
                  <SectionTitle title="Equipos afiliados" action={teams.length > 3 ? `Ver los ${teams.length} equipos →` : `${teams.length} equipos`} />
                  <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                    {featuredTeams.map((team) => (
                      <Link key={team.id} href={`/equipos/${team.id}`} className="group flex flex-col gap-5 rounded-[24px] border border-[var(--ax-line)] bg-[var(--ax-surface)] p-7 transition hover:-translate-y-0.5 hover:border-[var(--ax-accent-text)]/60">
                        <div className="flex items-center gap-4">
                          <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-[16px] bg-[var(--ax-surface-raised)] text-[var(--ax-accent-text)]">
                            {team.logo_url ? <img src={team.logo_url} alt={team.name} className="h-full w-full object-cover" /> : <span className="font-display text-2xl font-bold">{team.name.slice(0, 2).toUpperCase()}</span>}
                          </div>
                          <div className="min-w-0">
                            <h3 className="font-display text-3xl font-bold uppercase leading-tight">{team.name}</h3>
                            <div className="text-sm text-[var(--ax-muted)]">
                              {team.discipline_name && <p>{team.discipline_name}</p>}
                              {team.city && <p>{team.city}</p>}
                            </div>
                          </div>
                        </div>
                        <span className="mt-auto inline-flex items-center gap-2 text-sm font-semibold text-[var(--ax-accent-text)]">Ver equipo<ArrowUpRight size={16} /></span>
                      </Link>
                    ))}
                  </div>
                </section>
              )}
      
              {/* Torneos y eventos */}
              {tournaments.length > 0 && (
                <section id="torneos" className="space-y-6">
                  <SectionTitle title="Torneos y eventos" />
                  <div className="flex flex-wrap gap-2">
                    {(Object.keys(filterLabels) as TournamentFilter[]).map((filter) => (
                      <button key={filter} type="button" onClick={() => setTournamentFilter(filter)} className={`cursor-pointer rounded-full px-4 py-2 text-sm font-semibold transition ${tournamentFilter === filter ? 'bg-[var(--ax-accent)] text-[var(--ax-on-accent)]' : 'border border-[var(--ax-line)] text-[var(--ax-text)] hover:border-[var(--ax-accent-text)]'}`}>{filterLabels[filter]}</button>
                    ))}
                  </div>
                  {visibleTournaments.length ? (
                    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                      {visibleTournaments.map((tournament) => <TournamentCard key={tournament.id} tournament={tournament} />)}
                    </div>
                  ) : <EmptyState>No hay torneos publicados con este filtro.</EmptyState>}
                </section>
              )}
      
              {/* Organizaciones que supervisa; si no supervisa ninguna, organizaciones a las que pertenece */}
              {supervised.length > 0 && (
                <HierarchySection title="Organizaciones que supervisa" items={supervised} subtitle="Organización subordinada" />
              )}
              {supervised.length === 0 && parents.length > 0 && (
                <HierarchySection title="Organizaciones a las que pertenece" items={parents} subtitle="Organización superior" />
              )}
      
              <footer className="flex flex-col gap-2 border-t border-[var(--ax-line)] pt-8 text-sm text-[var(--ax-muted)] sm:flex-row sm:justify-between">
                <span>AthlonX · Perfil público de organización</span>
                <span>Datos publicados por la organización</span>
              </footer>
            </div>
    </>
  )
}
