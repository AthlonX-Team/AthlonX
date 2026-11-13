'use client'

import { Globe2, Mail, Phone } from 'lucide-react';
import { Label } from '../../_components/types';
import { externalUrl, roleNames, staffRoles } from '../../_components/utils';
import type { usePageState } from '../../_hooks/use-page-state';

export function createPagePart1(ctx: ReturnType<typeof usePageState>) {
  const { team, labels, players, divisions, tournaments, tournamentFilter, rosterFilter } = ctx

  // Plantilla: jugadores de las divisiones (con su división); si no hay divisiones, la lista general del equipo.
    const fullRoster = divisions.length
      ? divisions.flatMap((division) => division.players.map((player) => ({ ...player, division_id: division.id, division_name: division.name })))
      : players
  const uniqueRosterIds = new Set(fullRoster.map((player) => player.id))
  const roster = rosterFilter === 'all' ? fullRoster : fullRoster.filter((player) => player.division_id === rosterFilter)
  const staff = labels.filter((label) => staffRoles.includes(label.role))
  const typeLabelByRole = (label: Label) => label.role_label || roleNames[label.role] || label.role
  const visibleTournaments = tournaments.filter((tournament) => {
      if (tournamentFilter === 'all') return true
      if (tournamentFilter === 'created') return tournament.participation_type !== 'participated'
      return tournament.participation_type !== 'created'
    })
  const initials = team.name.split(' ').filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase() || 'AX'
  const location = [team.city, team.country].filter(Boolean).join(', ')
  const stats = [
      { value: uniqueRosterIds.size, label: 'Jugadores' },
      { value: divisions.length, label: 'Divisiones' },
      { value: tournaments.length, label: 'Torneos' },
    ].filter((stat) => stat.value > 0)
  const teamData = [
      { label: 'Disciplina', value: team.discipline?.name ?? null },
      { label: 'Usuario público', value: team.handle ? `@${team.handle}` : null },
      { label: 'Ciudad', value: team.city },
      { label: 'País', value: team.country },
      { label: 'Código AthlonX', value: team.athlonx_code },
      { label: 'Organización', value: team.organization?.name ?? null },
    ].filter((item): item is { label: string; value: string } => Boolean(item.value))
  const contactRows = [
      { icon: <Mail size={16} />, label: 'Correo', value: team.contact_email, href: team.contact_email ? `mailto:${team.contact_email}` : undefined },
      { icon: <Phone size={16} />, label: 'Teléfono', value: team.contact_phone, href: team.contact_phone ? `tel:${team.contact_phone}` : undefined },
      { icon: <Globe2 size={16} />, label: 'Sitio web', value: team.website_url, href: team.website_url ? externalUrl(team.website_url) : undefined },
    ].filter((row): row is typeof row & { value: string } => Boolean(row.value))

  return {
    fullRoster,
    uniqueRosterIds,
    roster,
    staff,
    typeLabelByRole,
    visibleTournaments,
    initials,
    location,
    stats,
    teamData,
    contactRows,
  }
}
