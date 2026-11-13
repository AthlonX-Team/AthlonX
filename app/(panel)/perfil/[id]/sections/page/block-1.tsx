'use client'

import Link from 'next/link'
import { ArrowLeft, ArrowUpRight } from 'lucide-react'
import { ContactRow } from '../../_components/contact-row'
import { Datum } from '../../../../_components/datum'
import { SectionTitle } from '../../../../_components/section-title'
import { Stat } from '../../../../_components/stat'
import { TournamentCard } from '../../_components/tournament-card'
import { roleNames } from '../../_components/utils'
import type { PageVm } from '../../_hooks/page-vm'

export function PageBlock1({ vm }: { vm: PageVm }) {
  const { router, watermark, profile, teams, uniqueTeams, organizations, tournaments, roleTags, initials, stats, infoItems, disciplines, contactRows } = vm
  return (
    <>
      <div className="mx-auto max-w-[1280px] space-y-8 px-5 py-8 lg:px-10">
        <button
          type="button"
          onClick={() => router.back()}
          className="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-[var(--ax-muted)] transition hover:text-[var(--ax-accent-text)]"
        >
          <ArrowLeft size={18} />
          Volver a la búsqueda
        </button>
        {/* Encabezado */}
        <section className="relative overflow-hidden rounded-[28px] border border-[var(--ax-line)] bg-[var(--ax-surface)] px-6 pb-10 pt-12 sm:px-12">
          {watermark && (
            <span aria-hidden="true" className="pointer-events-none absolute -right-6 top-8 font-display text-[200px] font-bold uppercase leading-none text-[var(--ax-watermark)] sm:text-[280px]">
              {watermark}
            </span>
          )}
          <div aria-hidden="true" className="absolute -left-16 bottom-16 h-2 w-[120%] -rotate-[9deg] bg-[var(--ax-accent)]" />
          <div className="relative flex flex-col gap-8 md:flex-row md:items-center">
            <div className={`flex h-36 w-36 shrink-0 items-center justify-center overflow-hidden rounded-[32px] text-[var(--ax-on-accent)] ${profile.avatar_url ? '' : 'bg-[var(--ax-accent)]'}`}>
              {profile.avatar_url ? (
                <img src={profile.avatar_url} alt={`Foto de ${profile.full_name}`} className="h-full w-full object-cover" />
              ) : (
                <span className="font-display text-6xl font-bold">{initials}</span>
              )}
            </div>
            <div className="min-w-0 flex-1 space-y-4">
              {roleTags.length > 0 && <p className="font-heading text-sm font-semibold uppercase tracking-[.22em] text-[var(--ax-accent-text)]">{roleTags.join(' · ')}</p>}
              <h1 className="break-words font-display text-4xl font-bold uppercase leading-[0.95] sm:text-6xl lg:text-[80px]">{profile.full_name}</h1>
              <div className="flex flex-wrap gap-2.5">
                {[profile.username ? `@${profile.username}` : null, profile.athlonx_code, profile.country].filter(Boolean).map((item) => (
                  <span key={item} className="rounded-full border border-[var(--ax-line)] bg-[var(--ax-surface-raised)] px-4 py-2 text-sm font-medium">
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Estadísticas: solo se muestran los valores mayores que 0 */}
        {stats.length > 0 && (
          <section className="grid gap-5 sm:grid-cols-2 md:grid-cols-3">
            {stats.map((stat) => (
              <Stat key={stat.label} value={stat.value} label={stat.label} />
            ))}
          </section>
        )}

        {/* Información y contacto */}
        <section className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
          <div className="space-y-6 rounded-[28px] border border-[var(--ax-line)] bg-[var(--ax-surface)] p-8 sm:p-10">
            <h2 className="font-heading text-5xl font-semibold uppercase leading-none">Información</h2>
            {infoItems.length > 0 && (
              <div className="grid gap-4 sm:grid-cols-2">
                {infoItems.map((item) => (
                  <Datum key={item.label} label={item.label} value={item.value} />
                ))}
              </div>
            )}
            {disciplines.length > 0 && (
              <div className="space-y-3">
                <p className="text-xs font-semibold uppercase tracking-[.16em] text-[var(--ax-muted)]">Disciplinas</p>
                <div className="flex flex-wrap gap-2">
                  {disciplines.map((discipline, index) => (
                    <span
                      key={discipline.id}
                      className={`rounded-full px-4 py-2 text-sm font-semibold ${index === 0 ? 'bg-[var(--ax-accent)] text-[var(--ax-on-accent)]'
                        : 'bg-[var(--ax-surface-raised)] text-[var(--ax-text)]'}`}
                    >
                      {discipline.name}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
          <div className="h-fit space-y-1 rounded-[28px] border border-[var(--ax-line)] bg-[var(--ax-surface)] p-8">
            <h2 className="mb-3 font-heading text-3xl font-semibold uppercase">Contacto</h2>
            {contactRows.map((row) => (
              <ContactRow key={row.label} icon={row.icon} label={row.label} value={row.value} href={row.href} />
            ))}
            {contactRows.length === 0 && <p className="text-sm text-[var(--ax-muted)]">Esta persona no ha publicado datos de contacto.</p>}
            <p className="pt-4 text-xs leading-5 text-[var(--ax-muted)]">Solo se muestra lo que la persona hizo público en su privacidad.</p>
          </div>
        </section>

        {/* Equipos y roles */}
        {uniqueTeams.length > 0 && (
          <section className="space-y-6">
            <SectionTitle title="Equipos y roles" action={`${uniqueTeams.length} ${uniqueTeams.length === 1 ? 'equipo' : 'equipos'}`} />
            <div className="grid gap-5 md:grid-cols-2">
              {teams.map((team) => (
                <article key={`${team.team_id}-${team.role}`} className="flex flex-col gap-4 rounded-[24px] border border-[var(--ax-line)] bg-[var(--ax-surface)] p-7">
                  <h3 className="font-display text-3xl font-bold uppercase leading-tight">{team.team_name}</h3>
                  <p className="text-sm text-[var(--ax-muted)]">{[team.discipline_name, team.team_city].filter(Boolean).join(' · ') || 'Equipo'}</p>
                  <span className="w-fit rounded-full bg-[var(--ax-accent)] px-3 py-1 text-xs font-bold text-[var(--ax-on-accent)]">{team.role_label || roleNames[team.role] || team.role}</span>
                  <Link
                    href={`/equipos/${team.team_id}`}
                    className={[
                      'mt-auto inline-flex w-fit cursor-pointer items-center gap-2 rounded-full border border-[var(--ax-line)] px-5 py-2.5 text-sm font-semibold',
                      'transition hover:border-[var(--ax-accent-text)] hover:text-[var(--ax-accent-text)]',
                    ].join(' ')}
                  >
                    Ver equipo
                    <ArrowUpRight size={16} />
                  </Link>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* Organizaciones */}
        {organizations.length > 0 && (
          <section className="space-y-6">
            <SectionTitle title="Organizaciones" action={`${organizations.length} ${organizations.length === 1 ? 'organización' : 'organizaciones'}`} />
            <div className="divide-y divide-[var(--ax-line)] rounded-[28px] border border-[var(--ax-line)] bg-[var(--ax-surface)] px-6">
              {organizations.map((org) => (
                <div key={org.organization_id} className="flex flex-wrap items-center justify-between gap-4 py-5">
                  <div className="min-w-0">
                    <p className="truncate text-lg font-semibold">{org.name}</p>
                    <p className="text-sm text-[var(--ax-muted)]">{roleNames[org.role] || org.role}</p>
                  </div>
                  <Link
                    href={`/organizaciones/${org.organization_id}`}
                    className={[
                      'inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-full border border-[var(--ax-line)] px-5 py-2.5 text-sm font-semibold',
                      'transition hover:border-[var(--ax-accent-text)] hover:text-[var(--ax-accent-text)]',
                    ].join(' ')}
                  >
                    Ver organización
                    <ArrowUpRight size={16} />
                  </Link>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Torneos y eventos */}
        {tournaments.length > 0 && (
          <section id="torneos" className="space-y-6">
            <SectionTitle title="Torneos y eventos" action={`${tournaments.length} en total`} />
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {tournaments.map((tournament) => (
                <TournamentCard key={tournament.id} tournament={tournament} />
              ))}
            </div>
          </section>
        )}

        <footer className="flex flex-col gap-2 border-t border-[var(--ax-line)] pt-8 text-sm text-[var(--ax-muted)] sm:flex-row sm:justify-between">
          <span>AthlonX · Perfil público de persona</span>
          <span>Datos publicados por la persona</span>
        </footer>
      </div>
    </>
  )
}
