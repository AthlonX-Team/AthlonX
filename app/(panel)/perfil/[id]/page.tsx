'use client'

import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { ArrowLeft, ArrowUpRight, Mail, Phone } from 'lucide-react';
import { useEffect, useState } from 'react'
import { supabase } from '../../../../lib/supabase'
import { ContactRow } from './_components/contact-row';
import { Datum } from './_components/datum';
import { SectionTitle } from './_components/section-title';
import { Shell } from './_components/shell';
import { Stat } from './_components/stat';
import { TournamentCard } from './_components/tournament-card';
import { PersonaPayload, TeamAffiliation } from './_components/types';
import { initialsOf, normalizePayload, pickRandom, roleNames, visibleRoles } from './_components/utils';



export default function PublicPersonaPage() {
  const params = useParams<{ id: string }>()
  const router = useRouter()
  const [data, setData] = useState<PersonaPayload | null>(null)
  const [watermark, setWatermark] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadPersonaProfile() {
      if (!supabase || !params.id) {
        setError('No se pudo identificar el perfil.')
        setLoading(false)
        return
      }
      const { data: response, error: profileError } = await supabase.rpc('get_public_persona_profile', { p_profile_id: params.id })
      if (profileError) {
        setError(profileError.message)
        setLoading(false)
        return
      }
      let payload = normalizePayload(response as Partial<PersonaPayload>)
      // Compatibilidad: si el id corresponde a un jugador, se usa su perfil público.
      if (!payload.profile) {
        const { data: playerResponse, error: playerError } = await supabase.rpc('get_public_player_profile', { p_player_id: params.id })
        if (playerError) {
          setError(playerError.message)
          setLoading(false)
          return
        }
        payload = normalizePayload(playerResponse as Partial<PersonaPayload> & { team_affiliations?: TeamAffiliation[] })
      }
      // La disciplina de la marca de agua se elige al azar; se oculta si la persona no tiene disciplinas.
      setWatermark(pickRandom(payload.disciplines)?.name ?? null)
      setData(payload)
      setLoading(false)
    }
    void loadPersonaProfile()
  }, [params.id])

  if (loading) return <Shell><p className="text-[var(--ax-muted)]">Cargando perfil...</p></Shell>
  if (error || !data?.profile) return <Shell><div className="rounded-[10px] border border-red-400/30 bg-red-500/10 p-5 text-red-200">{error || 'Este perfil no está disponible.'}</div></Shell>

  const profile = data.profile
  const teams = data.teams
  const uniqueTeams = [...new Map(teams.map((team) => [team.team_id, team])).values()]
  const organizations = [...new Map(data.organizations.map((org) => [org.organization_id, org])).values()]
  const tournaments = data.tournaments
  const roleTags = [...new Set(data.roles.filter((item) => visibleRoles.includes(item.role)).map((item) => roleNames[item.role] ?? item.role))]
  const initials = initialsOf(profile.full_name)

  const stats = [
    { value: uniqueTeams.length, label: 'Equipos' },
    { value: organizations.length, label: 'Organizaciones' },
    { value: tournaments.length, label: 'Torneos' },
  ].filter((stat) => stat.value > 0)

  const infoItems = [
    { label: 'Usuario', value: profile.username ? `@${profile.username}` : null },
    { label: 'Código AthlonX', value: profile.athlonx_code },
    { label: 'Edad', value: data.public_age != null ? `${data.public_age} años` : null },
    { label: 'País', value: profile.country },
  ].filter((item): item is { label: string; value: string } => Boolean(item.value))

  const disciplines = data.disciplines
  const contactRows = [
    { icon: <Mail size={16} />, label: 'Correo', value: data.contact?.email ?? null, href: data.contact?.email ? `mailto:${data.contact.email}` : undefined },
    { icon: <Phone size={16} />, label: 'Teléfono', value: data.contact?.phone ?? null, href: data.contact?.phone ? `tel:${data.contact.phone}` : undefined },
  ].filter((row): row is typeof row & { value: string } => Boolean(row.value))

  return (
    <main className="min-h-screen bg-[var(--ax-bg)] pb-16 text-[var(--ax-text)] lg:ml-64">
      <div className="mx-auto max-w-[1280px] space-y-8 px-5 py-8 lg:px-10">
        <button type="button" onClick={() => router.back()} className="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-[var(--ax-muted)] transition hover:text-[var(--ax-accent-text)]"><ArrowLeft size={18} />Volver a la búsqueda</button>

        {/* Encabezado */}
        <section className="relative overflow-hidden rounded-[28px] border border-[var(--ax-line)] bg-[var(--ax-surface)] px-6 pb-10 pt-12 sm:px-12">
          {watermark && <span aria-hidden="true" className="pointer-events-none absolute -right-6 top-8 font-display text-[200px] font-bold uppercase leading-none text-[var(--ax-watermark)] sm:text-[280px]">{watermark}</span>}
          <div aria-hidden="true" className="absolute -left-16 bottom-16 h-2 w-[120%] -rotate-[9deg] bg-[var(--ax-accent)]" />
          <div className="relative flex flex-col gap-8 md:flex-row md:items-center">
            <div className={`flex h-36 w-36 shrink-0 items-center justify-center overflow-hidden rounded-[32px] text-[var(--ax-on-accent)] ${profile.avatar_url ? '' : 'bg-[var(--ax-accent)]'}`}>
              {profile.avatar_url ? <img src={profile.avatar_url} alt={`Foto de ${profile.full_name}`} className="h-full w-full object-cover" /> : <span className="font-display text-6xl font-bold">{initials}</span>}
            </div>
            <div className="min-w-0 flex-1 space-y-4">
              {roleTags.length > 0 && <p className="font-heading text-sm font-semibold uppercase tracking-[.22em] text-[var(--ax-accent-text)]">{roleTags.join(' · ')}</p>}
              <h1 className="break-words font-display text-4xl font-bold uppercase leading-[0.95] sm:text-6xl lg:text-[80px]">{profile.full_name}</h1>
              <div className="flex flex-wrap gap-2.5">
                {[profile.username ? `@${profile.username}` : null, profile.athlonx_code, profile.country].filter(Boolean).map((item) => <span key={item} className="rounded-full border border-[var(--ax-line)] bg-[var(--ax-surface-raised)] px-4 py-2 text-sm font-medium">{item}</span>)}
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

        {/* Información y contacto */}
        <section className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
          <div className="space-y-6 rounded-[28px] border border-[var(--ax-line)] bg-[var(--ax-surface)] p-8 sm:p-10">
            <h2 className="font-heading text-5xl font-semibold uppercase leading-none">Información</h2>
            {infoItems.length > 0 && (
              <div className="grid gap-4 sm:grid-cols-2">
                {infoItems.map((item) => <Datum key={item.label} label={item.label} value={item.value} />)}
              </div>
            )}
            {disciplines.length > 0 && (
              <div className="space-y-3">
                <p className="text-xs font-semibold uppercase tracking-[.16em] text-[var(--ax-muted)]">Disciplinas</p>
                <div className="flex flex-wrap gap-2">
                  {disciplines.map((discipline, index) => <span key={discipline.id} className={`rounded-full px-4 py-2 text-sm font-semibold ${index === 0 ? 'bg-[var(--ax-accent)] text-[var(--ax-on-accent)]' : 'bg-[var(--ax-surface-raised)] text-[var(--ax-text)]'}`}>{discipline.name}</span>)}
                </div>
              </div>
            )}
          </div>
          <div className="h-fit space-y-1 rounded-[28px] border border-[var(--ax-line)] bg-[var(--ax-surface)] p-8">
            <h2 className="mb-3 font-heading text-3xl font-semibold uppercase">Contacto</h2>
            {contactRows.map((row) => <ContactRow key={row.label} icon={row.icon} label={row.label} value={row.value} href={row.href} />)}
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
                  <Link href={`/equipos/${team.team_id}`} className="mt-auto inline-flex w-fit cursor-pointer items-center gap-2 rounded-full border border-[var(--ax-line)] px-5 py-2.5 text-sm font-semibold transition hover:border-[var(--ax-accent-text)] hover:text-[var(--ax-accent-text)]">Ver equipo<ArrowUpRight size={16} /></Link>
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
                  <Link href={`/organizaciones/${org.organization_id}`} className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-full border border-[var(--ax-line)] px-5 py-2.5 text-sm font-semibold transition hover:border-[var(--ax-accent-text)] hover:text-[var(--ax-accent-text)]">Ver organización<ArrowUpRight size={16} /></Link>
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
              {tournaments.map((tournament) => <TournamentCard key={tournament.id} tournament={tournament} />)}
            </div>
          </section>
        )}

        <footer className="flex flex-col gap-2 border-t border-[var(--ax-line)] pt-8 text-sm text-[var(--ax-muted)] sm:flex-row sm:justify-between">
          <span>AthlonX · Perfil público de persona</span>
          <span>Datos publicados por la persona</span>
        </footer>
      </div>
    </main>
  )
}
