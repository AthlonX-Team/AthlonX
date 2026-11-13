'use client'

import { Mail, Phone } from 'lucide-react';
import { initialsOf, roleNames, visibleRoles } from '../../_components/utils';
import type { usePageState } from '../../_hooks/use-page-state';

export function createPagePart1(ctx: ReturnType<typeof usePageState>) {
  const { data } = ctx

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

  return {
    profile,
    teams,
    uniqueTeams,
    organizations,
    tournaments,
    roleTags,
    initials,
    stats,
    infoItems,
    disciplines,
    contactRows,
  }
}
