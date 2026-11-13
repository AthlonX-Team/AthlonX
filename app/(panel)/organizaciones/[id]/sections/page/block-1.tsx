'use client'

import { ArrowLeft } from 'lucide-react'
import { ContactRow } from '../../_components/contact-row'
import { Datum } from '../../../../_components/datum'
import { HierarchySection } from '../../_components/hierarchy-section'
import { OrgPageHero } from '../../_components/org-page-hero'
import { OrgPageTeams, OrgPageTournaments } from '../../_components/org-page-teams-tournaments'
import { SocialRow } from '../../_components/social-row'
import { Stat } from '../../../../_components/stat'
import type { PageVm } from '../../_hooks/page-vm'

export function PageBlock1({ vm }: { vm: PageVm }) {
  const { router, disciplines, modalities, stats, organizationData, socialRows, contactRows, supervised, parents, organization } = vm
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

        <OrgPageHero vm={vm} />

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
            <h2 className="font-heading text-5xl font-semibold uppercase leading-none">Sobre la organización</h2>
            <p className="text-lg leading-8 text-[var(--ax-muted)]">
              {organization.description || 'Esta organización todavía no ha publicado una descripción institucional.'}
            </p>
            {organizationData.length > 0 && (
              <div className="grid gap-4 sm:grid-cols-2">
                {organizationData.map((item) => (
                  <Datum key={item.label} label={item.label} value={item.value} />
                ))}
              </div>
            )}
          </div>
          <div className="space-y-6">
            <div className="space-y-4 rounded-[28px] border border-[var(--ax-line)] bg-[var(--ax-surface)] p-8">
              <h2 className="font-heading text-3xl font-semibold uppercase">Disciplinas</h2>
              {disciplines.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {disciplines.map((item) => (
                    <span key={item.id} className="rounded-full bg-[var(--ax-accent)] px-4 py-2 text-sm font-bold text-[var(--ax-on-accent)]">
                      {item.name}
                    </span>
                  ))}
                </div>
              )}
              {modalities.length > 0 && (
                <>
                  <p className="pt-2 font-heading text-sm font-semibold uppercase tracking-[.2em] text-[var(--ax-muted)]">Modalidades</p>
                  <div className="flex flex-wrap gap-2">
                    {modalities.map((item) => (
                      <span key={item.id} className="rounded-full border border-[var(--ax-line)] px-4 py-2 text-sm font-medium">
                        {item.name}
                      </span>
                    ))}
                  </div>
                </>
              )}
              {disciplines.length === 0 && modalities.length === 0 && <span className="text-sm text-[var(--ax-muted)]">No hay disciplinas publicadas.</span>}
            </div>
            <div className="space-y-1 rounded-[28px] border border-[var(--ax-line)] bg-[var(--ax-surface)] p-8">
              <h2 className="mb-3 font-heading text-3xl font-semibold uppercase">Contacto</h2>
              {contactRows.map((row) => (
                <ContactRow key={row.label} icon={row.icon} label={row.label} value={row.value} href={row.href} />
              ))}
              {socialRows.map((row) => (
                <SocialRow key={row.label} label={row.label} Icon={row.Icon} href={row.href} />
              ))}
              {contactRows.length === 0 && socialRows.length === 0 && (
                <p className="text-sm text-[var(--ax-muted)]">Esta organización no ha publicado canales de contacto.</p>
              )}
            </div>
          </div>
        </section>

        {/* Equipos afiliados: 3 equipos al azar */}
        <OrgPageTeams vm={vm} />

        {/* Torneos y eventos */}
        <OrgPageTournaments vm={vm} />

        {/* Organizaciones que supervisa; si no supervisa ninguna, organizaciones a las que pertenece */}
        {supervised.length > 0 && <HierarchySection title="Organizaciones que supervisa" items={supervised} subtitle="Organización subordinada" />}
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
