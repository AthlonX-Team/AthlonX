'use client'

import { ArrowDown } from 'lucide-react'
import { Badge, EntityMark, Segment, buttonClass } from '../../../../../../Components/mi-equipo/ui'
import { ProfileContact, ProfileEmpty, ProfileFacts, ProfileHero, ProfileList, ProfilePage, ProfileRow, ProfileSection, ProfileStats, TournamentRow } from '../../../../_components/profile-kit'
import { TournamentFilter } from '../../_components/types'
import { filterLabels, formatDateRange, participationNames, relationshipNames, statusNames } from '../../_components/utils'
import type { PageVm } from '../../_hooks/page-vm'

// Perfil público de una organización, con el mismo diseño que el resto del panel.
export function PageBlock1({ vm }: { vm: PageVm }) {
  const { organization, typeLabel, disciplineNames, disciplines, modalities, stats, organizationData, socialRows, contactRows, supervised, parents, teams } = vm
  const { tournaments, tournamentFilter, setTournamentFilter, visibleTournaments } = vm
  const hierarchy = supervised.length ? { title: 'Organizaciones que supervisa', items: supervised, note: 'Organización subordinada' } : { title: 'Organizaciones a las que pertenece', items: parents, note: 'Organización superior' }
  const contact = [
    ...contactRows.map((row) => ({ key: row.label, icon: row.icon, label: row.label, value: row.value, href: row.href })),
    ...socialRows.map((row) => ({ key: row.label, icon: <row.Icon />, label: row.label, href: row.href })),
  ]

  return (
    <ProfilePage>
      <ProfileHero
        name={organization.name}
        image={organization.logo_url}
        eyebrow={[typeLabel, disciplineNames].filter(Boolean).join(' · ')}
        chips={[organization.city, organization.country, organization.athlonx_code]}
        actions={
          tournaments.length > 0 ? (
            <a href="#torneos" className={buttonClass('secondary', 'md')}>
              <ArrowDown size={16} aria-hidden="true" />
              Ver torneos
            </a>
          ) : undefined
        }
      />

      <ProfileStats stats={stats} />

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:gap-6">
        <ProfileSection id="sobre" title="Sobre la organización">
          <p className="text-[15px] leading-6 text-[var(--ax-text-secondary)]">{organization.description || 'Esta organización todavía no ha publicado una descripción institucional.'}</p>
          <ProfileFacts items={organizationData} />
        </ProfileSection>
        <div className="space-y-5 lg:space-y-6">
          <ProfileSection id="disciplinas" title="Disciplinas">
            {disciplines.length || modalities.length ? (
              <div className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  {disciplines.map((item) => (
                    <Badge key={item.id} tone="success">
                      {item.name}
                    </Badge>
                  ))}
                </div>
                {modalities.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {modalities.map((item) => (
                      <Badge key={item.id}>{item.name}</Badge>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <p className="text-sm text-[var(--ax-muted)]">No hay disciplinas publicadas.</p>
            )}
          </ProfileSection>
          <ProfileSection id="contacto" title="Contacto">
            <ProfileContact rows={contact} empty="Esta organización no ha publicado canales de contacto." />
          </ProfileSection>
        </div>
      </div>

      {teams.length > 0 && (
        <ProfileSection id="equipos" title="Equipos afiliados" count={teams.length}>
          <ProfileList>
            {teams.map((team) => (
              <ProfileRow
                key={team.id}
                href={`/equipos/${team.id}`}
                mark={<EntityMark name={team.name} src={team.logo_url} />}
                title={team.name}
                subtitle={[team.discipline_name, team.city].filter(Boolean).join(' · ')}
              />
            ))}
          </ProfileList>
        </ProfileSection>
      )}

      {tournaments.length > 0 && (
        <ProfileSection id="torneos" title="Torneos y eventos" count={tournaments.length}>
          <div className="-mx-1 flex gap-2 overflow-x-auto px-1">
            {(Object.keys(filterLabels) as TournamentFilter[]).map((filter) => (
              <Segment key={filter} active={tournamentFilter === filter} label={filterLabels[filter]} onClick={() => setTournamentFilter(filter)} />
            ))}
          </div>
          {visibleTournaments.length ? (
            <ProfileList>
              {visibleTournaments.map((tournament) => (
                <TournamentRow
                  key={tournament.id}
                  id={tournament.id}
                  name={tournament.name}
                  cover={tournament.cover_url}
                  dates={formatDateRange(tournament.start_date, tournament.end_date)}
                  meta={[tournament.discipline_name, tournament.modality?.name].filter(Boolean).join(' · ')}
                  note={participationNames[tournament.participation_type]}
                  status={statusNames[tournament.status ?? ''] ?? null}
                />
              ))}
            </ProfileList>
          ) : (
            <ProfileEmpty title="Sin torneos" description="No hay torneos con este filtro." />
          )}
        </ProfileSection>
      )}

      {hierarchy.items.length > 0 && (
        <ProfileSection id="jerarquia" title={hierarchy.title} count={hierarchy.items.length}>
          <ProfileList>
            {hierarchy.items.map((relation) => (
              <ProfileRow
                key={relation.id}
                href={`/organizaciones/${relation.organization_id}`}
                mark={<EntityMark name={relation.organization_name} />}
                title={relation.organization_name}
                subtitle={[hierarchy.note, relation.discipline_name].filter(Boolean).join(' · ')}
                trailing={<Badge tone="success">{relationshipNames[relation.relationship_type] || relation.relationship_type}</Badge>}
              />
            ))}
          </ProfileList>
        </ProfileSection>
      )}
    </ProfilePage>
  )
}
