'use client'

import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { ArrowLeft, ArrowUpRight, Globe2, Mail, Phone } from 'lucide-react';
import { useEffect, useState } from 'react'
import { supabase } from '../../../../lib/supabase'
import { ContactRow } from './_components/contact-row';
import { Datum } from './_components/datum';
import { EmptyState } from './_components/empty-state';
import { HierarchySection } from './_components/hierarchy-section';
import { SectionTitle } from './_components/section-title';
import { Shell } from './_components/shell';
import { SocialRow } from './_components/social-row';
import { Stat } from './_components/stat';
import { TournamentCard } from './_components/tournament-card';
import { OrganizationPayload, Team, TournamentFilter } from './_components/types';
import { externalUrl, filterLabels, organizationTypes, pickRandom, shuffle, socialNetworks } from './_components/utils';




export default function PublicOrganizationPage() {
  const params = useParams<{ id: string }>()
  const router = useRouter()
  const [data, setData] = useState<OrganizationPayload | null>(null)
  const [tournamentFilter, setTournamentFilter] = useState<TournamentFilter>('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [watermark, setWatermark] = useState<string | null>(null)
  const [featuredTeams, setFeaturedTeams] = useState<Team[]>([])

  useEffect(() => {
    async function loadOrganization() {
      if (!supabase || !params.id) {
        setError('No se pudo identificar la organización.')
        setLoading(false)
        return
      }
      const { data: response, error: organizationError } = await supabase.rpc('get_public_organization_profile', { p_organization_id: params.id })
      if (organizationError) {
        setError(organizationError.message)
        setLoading(false)
        return
      }
      const payload = response as OrganizationPayload
      // Aleatorio en cada visita (solo en el cliente, para evitar diferencias de hidratación).
      const randomDiscipline = pickRandom(payload.disciplines ?? [])
      setWatermark(randomDiscipline ? randomDiscipline.name : null)
      setFeaturedTeams(shuffle(payload.teams ?? []).slice(0, 3))
      setData(payload)
      setLoading(false)
      if (!payload.organization) setError('Esta organización no está disponible.')
    }
    void loadOrganization()
  }, [params.id])

  if (loading) return <Shell><p className="text-[var(--ax-muted)]">Cargando organización...</p></Shell>
  if (error || !data?.organization) return <Shell><div className="rounded-[10px] border border-red-400/30 bg-red-500/10 p-5 text-red-200">{error || 'Esta organización no está disponible.'}</div></Shell>

  const organization = data.organization
  const disciplines = data.disciplines ?? []
  const modalities = data.modalities ?? []
  const teams = data.teams ?? []
  const relationships = data.relationships ?? []
  const tournaments = data.tournaments ?? []
  const typeLabel = organizationTypes[organization.type] || 'Organización'
  const disciplineNames = disciplines.map((item) => item.name).join(' · ')

  const stats = [
    { value: teams.length, label: 'Equipos afiliados' },
    { value: tournaments.filter((tournament) => tournament.participation_type !== 'participated').length, label: 'Torneos organizados' },
    { value: data.athlete_count ?? 0, label: 'Atletas registrados' },
  ].filter((stat) => stat.value > 0)

  const visibleTournaments = tournaments.filter((tournament) => {
    if (tournamentFilter === 'all') return true
    if (tournamentFilter === 'created') return tournament.participation_type !== 'participated'
    return tournament.participation_type !== 'created'
  })

  const initials = organization.name.split(' ').filter(Boolean).slice(0, 3).map((part) => part[0]).join('').toUpperCase() || 'AX'

  const organizationData = [
    { label: 'Tipo', value: typeLabel },
    { label: 'Sede', value: organization.city },
    { label: 'País', value: organization.country },
    { label: 'Código AthlonX', value: organization.athlonx_code },
  ].filter((item): item is { label: string; value: string } => Boolean(item.value))

  const socialRows = socialNetworks
    .filter((network) => Boolean(organization.social_links?.[network.key]))
    .map((network) => {
      const value = organization.social_links?.[network.key] ?? ''
      // WhatsApp guarda el número (con código de país); el enlace abre el chat directo.
      const href = network.key === 'whatsapp' ? `https://wa.me/${value.replace(/\D/g, '')}` : externalUrl(value)
      return { label: network.label, Icon: network.Icon, href }
    })

  const contactRows = [
    { icon: <Mail size={16} />, label: 'Correo', value: organization.contact_email, href: organization.contact_email ? `mailto:${organization.contact_email}` : undefined },
    { icon: <Phone size={16} />, label: 'Teléfono', value: organization.contact_phone, href: organization.contact_phone ? `tel:${organization.contact_phone}` : undefined },
    { icon: <Globe2 size={16} />, label: 'Sitio web', value: organization.website_url, href: organization.website_url ? externalUrl(organization.website_url) : undefined },
  ].filter((row): row is typeof row & { value: string } => Boolean(row.value))

  // Jerarquía: "subordinate" = organizaciones que esta organización supervisa; "superior" = organizaciones a las que pertenece.
  const supervised = relationships.filter((relation) => relation.direction === 'subordinate')
  const parents = relationships
    .filter((relation) => relation.direction === 'superior')
    .sort((a, b) => (b.authority_depth ?? 0) - (a.authority_depth ?? 0))

  return (
    <main className="min-h-screen bg-[var(--ax-bg)] pb-16 text-[var(--ax-text)] lg:ml-64">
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
    </main>
  )
}
