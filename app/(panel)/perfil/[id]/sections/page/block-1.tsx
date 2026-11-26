'use client'

import { Badge, EntityMark } from '../../../../../../Components/mi-equipo/ui'
import { ProfileContact, ProfileFacts, ProfileHero, ProfileList, ProfilePage, ProfileRow, ProfileSection, ProfileStats, TournamentRow } from '../../../../_components/profile-kit'
import { formatDateRange, roleNames, statusNames } from '../../_components/utils'
import type { PageVm } from '../../_hooks/page-vm'

// Perfil público de una persona, con el mismo diseño que el resto del panel.
export function PageBlock1({ vm }: { vm: PageVm }) {
  const { profile, teams, uniqueTeams, organizations, tournaments, roleTags, stats, infoItems, disciplines, contactRows } = vm
  return (
    <ProfilePage>
      <ProfileHero
        name={profile.full_name}
        image={profile.avatar_url}
        round
        eyebrow={roleTags.join(' · ')}
        chips={[profile.username ? `@${profile.username}` : null, profile.athlonx_code, profile.country]}
      />

      <ProfileStats stats={stats} />

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:gap-6">
        <ProfileSection id="informacion" title="Información">
          <ProfileFacts items={infoItems} />
          {disciplines.length > 0 && (
            <div className="space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-[.1em] text-[var(--ax-muted)]">Disciplinas</p>
              <div className="flex flex-wrap gap-2">
                {disciplines.map((discipline, index) => (
                  <Badge key={discipline.id} tone={index === 0 ? 'success' : 'neutral'}>
                    {discipline.name}
                  </Badge>
                ))}
              </div>
            </div>
          )}
          {!infoItems.length && !disciplines.length && <p className="text-sm text-[var(--ax-muted)]">Esta persona no ha publicado más información.</p>}
        </ProfileSection>
        <ProfileSection id="contacto" title="Contacto">
          <ProfileContact
            rows={contactRows.map((row) => ({ key: row.label, icon: row.icon, label: row.label, value: row.value, href: row.href }))}
            empty="Esta persona no ha publicado datos de contacto."
            note="Solo se muestra lo que la persona hizo público en su privacidad."
          />
        </ProfileSection>
      </div>

      {uniqueTeams.length > 0 && (
        <ProfileSection id="equipos" title="Equipos y roles" count={uniqueTeams.length}>
          <ProfileList>
            {teams.map((team) => (
              <ProfileRow
                key={`${team.team_id}-${team.role}`}
                href={`/equipos/${team.team_id}`}
                mark={<EntityMark name={team.team_name} />}
                title={team.team_name}
                subtitle={[team.discipline_name, team.team_city].filter(Boolean).join(' · ') || 'Equipo'}
                trailing={<Badge tone="success">{team.role_label || roleNames[team.role] || team.role}</Badge>}
              />
            ))}
          </ProfileList>
        </ProfileSection>
      )}

      {organizations.length > 0 && (
        <ProfileSection id="organizaciones" title="Organizaciones" count={organizations.length}>
          <ProfileList>
            {organizations.map((org) => (
              <ProfileRow
                key={org.organization_id}
                href={`/organizaciones/${org.organization_id}`}
                mark={<EntityMark name={org.name} />}
                title={org.name}
                subtitle={org.athlonx_code}
                trailing={<Badge>{roleNames[org.role] || org.role}</Badge>}
              />
            ))}
          </ProfileList>
        </ProfileSection>
      )}

      {tournaments.length > 0 && (
        <ProfileSection id="torneos" title="Torneos y eventos" count={tournaments.length}>
          <ProfileList>
            {tournaments.map((tournament) => (
              <TournamentRow
                key={tournament.id}
                id={tournament.id}
                name={tournament.name}
                cover={tournament.cover_url}
                dates={formatDateRange(tournament.start_date, tournament.end_date)}
                meta={[tournament.discipline_name, tournament.modality?.name].filter(Boolean).join(' · ')}
                note={tournament.created_by_profile ? 'Creado por esta persona' : tournament.status === 'finished' ? 'Participó con su equipo' : 'Participará con su equipo'}
                status={statusNames[tournament.status ?? ''] ?? null}
              />
            ))}
          </ProfileList>
        </ProfileSection>
      )}
    </ProfilePage>
  )
}
