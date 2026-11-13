'use client'

import Link from 'next/link'
import { ArrowLeft, ArrowUpRight } from 'lucide-react'
import { ContactRow } from '../../_components/contact-row'
import { Datum } from '../../../../_components/datum'
import { SectionTitle } from '../../../../_components/section-title'
import { Stat } from '../../../../_components/stat'
import { TeamPageHero } from '../../_components/team-page-hero'
import { TeamPageRoster } from '../../_components/team-page-roster'
import { roleNames } from '../../_components/utils'
import type { PageVm } from '../../_hooks/page-vm'

export function PageBlock2({ vm }: { vm: PageVm }) {
  const { router, team, staff, typeLabelByRole, stats, teamData, contactRows } = vm
  return (
    <>
      <button
        type="button"
        onClick={() => router.back()}
        className="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-[var(--ax-muted)] transition hover:text-[var(--ax-accent-text)]"
      >
        <ArrowLeft size={18} />
        Volver a la búsqueda
      </button>

      <TeamPageHero vm={vm} />

      {/* Estadísticas: solo se muestran los valores mayores que 0 */}
      {stats.length > 0 && (
        <section className="grid gap-5 sm:grid-cols-2 md:grid-cols-3">
          {stats.map((stat) => (
            <Stat key={stat.label} value={stat.value} label={stat.label} />
          ))}
        </section>
      )}

      {/* Información */}
      <section className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-6 rounded-[28px] border border-[var(--ax-line)] bg-[var(--ax-surface)] p-8 sm:p-10">
          <h2 className="font-heading text-5xl font-semibold uppercase leading-none">Sobre el equipo</h2>
          <p className="text-lg leading-8 text-[var(--ax-muted)]">{team.description || 'Este equipo todavía no ha publicado una descripción.'}</p>
          {teamData.length > 0 && (
            <div className="grid gap-4 sm:grid-cols-2">
              {teamData.map((item) => (
                <Datum key={item.label} label={item.label} value={item.value} />
              ))}
            </div>
          )}
        </div>
        <div className="space-y-6">
          {team.organization && (
            <div className="space-y-4 rounded-[28px] border border-[var(--ax-line)] bg-[var(--ax-surface)] p-8">
              <h2 className="font-heading text-3xl font-semibold uppercase">Organización</h2>
              <p className="text-xl font-semibold">{team.organization.name}</p>
              <Link
                href={`/organizaciones/${team.organization.id}`}
                className={[
                  'inline-flex cursor-pointer items-center gap-2 rounded-full border border-[var(--ax-line)] px-5 py-3 text-sm font-semibold',
                  'transition hover:border-[var(--ax-accent-text)] hover:text-[var(--ax-accent-text)]',
                ].join(' ')}
              >
                Ver organización
                <ArrowUpRight size={16} />
              </Link>
            </div>
          )}
          <div className="space-y-1 rounded-[28px] border border-[var(--ax-line)] bg-[var(--ax-surface)] p-8">
            <h2 className="mb-3 font-heading text-3xl font-semibold uppercase">Contacto</h2>
            {contactRows.map((row) => (
              <ContactRow key={row.label} icon={row.icon} label={row.label} value={row.value} href={row.href} />
            ))}
            {contactRows.length === 0 && <p className="text-sm text-[var(--ax-muted)]">Este equipo no ha publicado canales de contacto.</p>}
          </div>
        </div>
      </section>

      <TeamPageRoster vm={vm} />

      {/* Cuerpo técnico y directivos */}
      {staff.length > 0 && (
        <section className="space-y-6">
          <SectionTitle title="Cuerpo técnico y directivos" />
          <div className="divide-y divide-[var(--ax-line)] rounded-[28px] border border-[var(--ax-line)] bg-[var(--ax-surface)] px-6">
            {staff.map((person) => (
              <Link
                key={`${person.user_id}-${person.role}`}
                href={`/perfil/${person.user_id}`}
                className="flex items-center justify-between gap-4 py-5 transition hover:text-[var(--ax-accent-text)]"
              >
                <div className="flex items-center gap-4">
                  <div className={[
                    'flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[var(--ax-surface-raised)]',
                    'font-display text-xl font-bold text-[var(--ax-accent-text)]',
                  ].join(' ')}>
                    {person.avatar_url ? (
                      <img src={person.avatar_url} alt="" className="h-full w-full object-cover" />
                    ) : (
                      person.full_name.slice(0, 2).toUpperCase()
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-lg font-semibold">{person.full_name}</p>
                    <p className="text-sm text-[var(--ax-muted)]">{person.role_label || roleNames[person.role] || person.role}</p>
                  </div>
                </div>
                <span className="shrink-0 rounded-full border border-[var(--ax-line)] px-4 py-1.5 text-xs font-semibold text-[var(--ax-text)]">
                  {typeLabelByRole(person)}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}
      {/* Torneos y eventos */}
    </>
  )
}
