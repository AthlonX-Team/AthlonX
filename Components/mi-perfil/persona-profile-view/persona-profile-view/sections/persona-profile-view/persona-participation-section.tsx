import { Badge, cx } from '../../../../../mi-equipo/ui'
import { Card, CardRow, Chip, ListRow, Pending, ReadValue, RowList, SettingRow, Switch, initialsOf } from '../../../../ui'
import { roleLabels } from '../../../utils'
import type { PersonaprofileviewVm } from '../../_hooks/persona-profile-view-vm'

// Sección "Participación": roles, cargo de staff, equipos, organizaciones y torneos que supervisa.
export function PersonaParticipationSection({ vm }: { vm: PersonaprofileviewVm }) {
  const { profile, editing, roles, setRoles, tournaments, setTournaments, disabled } = vm
  return (
    <>
      <CardRow>
        <Card title="Roles" description="Tu cuenta de persona puede tener varios roles a la vez. Debe quedar al menos uno.">
          {editing ? (
            <div className="flex flex-wrap gap-2" role="group" aria-label="Roles personales">
              {(['atleta', 'entrenador', 'staff', 'directivo'] as const).map((value) => {
                const on = roles.includes(value)
                return (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setRoles(on ? roles.filter((role) => role !== value) : [...roles, value])}
                    className={cx(
                      'cursor-pointer rounded-full border px-3.5 py-1.5 text-sm font-semibold transition',
                      on
                        ? 'border-[var(--ax-accent-line)] bg-[var(--ax-accent-soft)] text-[var(--ax-accent-text)]'
                        : 'border-[var(--ax-line-strong)] text-[var(--ax-muted)] hover:border-[var(--ax-accent-text)]'
                    )}
                  >
                    {roleLabels[value]}
                  </button>
                )
              })}
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              {profile.roles.length ? profile.roles.map((role) => <Chip key={role} tone="lime">{roleLabels[role] ?? role}</Chip>) : <Pending>Aún no tienes roles asignados.</Pending>}
            </div>
          )}
        </Card>
        <Card title="Cargo de staff" description="Lista fija de cargos. Solo aplica si trabajas como staff de un equipo.">
          <ReadValue label="Cargo" value={profile.staffPositionName ?? ''} empty="Sin cargo de staff asignado" />
        </Card>
      </CardRow>
      <CardRow>
        <Card title="Equipos" description="Equipos en los que participas. Se muestran en tu perfil público.">
          {profile.teams.length ? (
            <RowList>
              {profile.teams.map((team) => (
                <ListRow
                  key={`${team.id}-${team.role}`}
                  initials={initialsOf(team.name)}
                  image={team.logoUrl}
                  title={team.name}
                  meta={[team.discipline, team.athlonxCode].filter(Boolean).join(' · ')}
                  right={<Badge>{team.roleLabel || roleLabels[team.role] || team.role}</Badge>}
                />
              ))}
            </RowList>
          ) : (
            <Pending>No participas en ningún equipo todavía.</Pending>
          )}
        </Card>
        <Card title="Organizaciones" description="Organizaciones que te han vinculado.">
          {profile.organizations.length ? (
            <RowList>
              {profile.organizations.map((org) => (
                <ListRow
                  key={`${org.id}-${org.role}`}
                  initials={initialsOf(org.name)}
                  image={org.logoUrl}
                  title={org.name}
                  meta={org.athlonxCode}
                  right={<Badge>{org.role === 'owner' ? 'Propietario' : roleLabels[org.role] ?? org.role}</Badge>}
                />
              ))}
            </RowList>
          ) : (
            <Pending>Sin organizaciones vinculadas.</Pending>
          )}
        </Card>
      </CardRow>
      <Card
        title="Torneos que supervisas"
        description={
          editing
            ? 'Elige qué torneos se muestran en tu perfil público. Lo que no marques queda privado.'
            : 'Pulsa Editar información para cambiar qué torneos se muestran en tu perfil público.'
        }
      >
        {tournaments.length ? (
          <RowList>
            {tournaments.map((item, index) => (
              <SettingRow
                key={item.id}
                title={item.name}
                description={item.visible ? 'Visible en tu perfil público' : 'Oculto en tu perfil público'}
                right={
                  <Switch
                    label={`Mostrar ${item.name}`}
                    checked={item.visible}
                    disabled={disabled}
                    onChange={(checked) => setTournaments((current) => current.map((row, rowIndex) => (rowIndex === index ? { ...row, visible: checked } : row)))}
                  />
                }
              />
            ))}
          </RowList>
        ) : (
          <Pending>No supervisas torneos todavía.</Pending>
        )}
      </Card>
    </>
  )
}
