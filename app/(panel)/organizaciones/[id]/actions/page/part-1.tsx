'use client'

import { Globe2, Mail, Phone } from 'lucide-react';
import { externalUrl, organizationTypes, socialNetworks } from '../../_components/utils';
import type { usePageState } from '../../_hooks/use-page-state';

export function createPagePart1(ctx: ReturnType<typeof usePageState>) {
  const { data, tournamentFilter } = ctx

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

  return {
    organization,
    disciplines,
    modalities,
    teams,
    relationships,
    tournaments,
    typeLabel,
    disciplineNames,
    stats,
    visibleTournaments,
    initials,
    organizationData,
    socialRows,
    contactRows,
    supervised,
    parents,
  }
}
