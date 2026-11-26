'use client'

import { ArrowDown } from 'lucide-react'
import { Avatar, Badge, EntityMark, Segment, buttonClass } from '../../../../../../Components/mi-equipo/ui'
import { ProfileContact, ProfileEmpty, ProfileFacts, ProfileHero, ProfileList, ProfilePage, ProfileRow, ProfileSection, ProfileStats, TournamentRow } from '../../../../_components/profile-kit'
import { TournamentFilter } from '../../_components/types'
import { divisionLabel, filterLabels, formatDateRange, participationNames, roleNames, statusNames } from '../../_components/utils'
import type { PageVm } from '../../_hooks/page-vm'

// Perfil público de un equipo, con el mismo diseño que el resto del panel.
export function PageBlock1({ vm }: { vm: PageVm }) {
  const { team, staff, typeLabelByRole, stats, teamData, contactRows, tournaments, tournamentFilter, setTournamentFilter, visibleTournaments } = vm
  const { divisions, fullRoster, uniqueRosterIds, rosterFilter, setRosterFilter, roster } = vm

  return (
    <ProfilePage>
      <ProfileHero
        name={team.name}
        image={team.logo_url}
        eyebrow={['Equipo', team.discipline?.name].filter(Boolean).join(' · ')}
        chips={[team.city, team.country, team.athlonx_code]}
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
        <ProfileSection id="sobre" title="Sobre el equipo">
          <p className="text-[15px] leading-6 text-[var(--ax-text-secondary)]">{team.description || 'Este equipo todavía no ha publicado una descripción.'}</p>
          <ProfileFacts items={teamData} />
        </ProfileSection>
        <div className="space-y-5 lg:space-y-6">
          {team.organization && (
            <ProfileSection id="organizacion" title="Organización">
              <ProfileList>
                <ProfileRow href={`/organizaciones/${team.organization.id}`} mark={<EntityMark name={team.organization.name} />} title={team.organization.name} subtitle="Organización a la que pertenece" />
              </ProfileList>
            </ProfileSection>
          )}
          <ProfileSection id="contacto" title="Contacto">
            <ProfileContact
              rows={contactRows.map((row) => ({ key: row.label, icon: row.icon, label: row.label, value: row.value, href: row.href }))}
              empty="Este equipo no ha publicado canales de contacto."
            />
          </ProfileSection>
        </div>
      </div>

      {fullRoster.length > 0 && (
        <ProfileSection id="plantilla" title="Plantilla" count={uniqueRosterIds.size}>
          {divisions.length > 1 && (
            <div className="-mx-1 flex gap-2 overflow-x-auto px-1">
              <Segment active={rosterFilter === 'all'} label="Todos" onClick={() => setRosterFilter('all')} />
              {divisions.map((division) => (
                <Segment key={division.id} active={rosterFilter === division.id} label={divisionLabel(division)} count={division.players.length} onClick={() => setRosterFilter(division.id)} />
              ))}
            </div>
          )}
          {roster.length ? (
            <ProfileList>
              {roster.map((player) => (
                <ProfileRow
                  key={`${player.id}-${player.division_id ?? 'general'}`}
                  href={player.profile_id ? `/perfil/${player.profile_id}` : null}
                  mark={<Avatar name={player.full_name} src={player.avatar_url} size={44} />}
                  title={player.full_name}
                  subtitle={[player.position || 'Posición pendiente', divisions.length > 1 && rosterFilter === 'all' ? player.division_name : null].filter(Boolean).join(' · ')}
                  trailing={
                    <span className="w-10 text-right font-display text-[28px] leading-none tabular-nums text-[var(--ax-accent-text)]" aria-label={player.shirt_number != null ? `Dorsal ${player.shirt_number}` : 'Sin dorsal'}>
                      {player.shirt_number ?? '—'}
                    </span>
                  }
                />
              ))}
            </ProfileList>
          ) : (
            <ProfileEmpty title="Sin jugadores" description="No hay jugadores en esta división." />
          )}
        </ProfileSection>
      )}

      {divisions.length > 1 && (
        <ProfileSection id="divisiones" title="Divisiones" count={divisions.length}>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {divisions.map((division) => (
              <div key={division.id} className="rounded-[14px] bg-[var(--ax-surface-raised)] px-4 py-3">
                <p className="truncate text-[15px] font-semibold">{division.name}</p>
                <p className="text-[13px] text-[var(--ax-muted)]">
                  {division.players.length} {division.players.length === 1 ? 'jugador' : 'jugadores'}
                  {division.athlonx_code ? ` · ${division.athlonx_code}` : ''}
                </p>
              </div>
            ))}
          </div>
        </ProfileSection>
      )}

      {staff.length > 0 && (
        <ProfileSection id="staff" title="Cuerpo técnico y directivos" count={staff.length}>
          <ProfileList>
            {staff.map((person) => (
              <ProfileRow
                key={`${person.user_id}-${person.role}`}
                href={`/perfil/${person.user_id}`}
                mark={<Avatar name={person.full_name} src={person.avatar_url} size={44} />}
                title={person.full_name}
                subtitle={person.role_label || roleNames[person.role] || person.role}
                trailing={<Badge>{typeLabelByRole(person)}</Badge>}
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
    </ProfilePage>
  )
}
