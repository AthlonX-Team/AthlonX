import Link from 'next/link'
import { Users } from 'lucide-react'
import { Badge, Button, buttonClass } from '../../../../../mi-equipo/ui'
import { TeamAttendanceTakersCard } from '../../../../../equipo/team-plan/team-attendance-takers-card'
import { TeamEventPermissionsCard } from '../../../../../equipo/team-plan/team-event-permissions-card'
import { TeamTreasurersCard } from '../../../../../equipo/team-plan/team-treasurers-card'
import { Card, CardRow, Chip, InlineConfirm, ListRow, Pending, RowList, SelectField, initialsOf } from '../../../../ui'
import { memberKey, memberRoleOptions, roleLabels } from '../../../utils'
import type { TeamprofileviewVm } from '../../_hooks/team-profile-view-vm'

// Sección "Roles" del perfil de equipo: directivos (con cambio de rol y baja), organización, tesorería y permisos.
export function TeamRolesSection({ vm }: { vm: TeamprofileviewVm }) {
  const { team, canEdit, directors, roleEdit, setRoleEdit, pending, setPending, memberBusy, memberError, setMemberError, runMemberAction } = vm
  return (
    <>
      <CardRow>
        <Card
          title="Directivos"
          description={
            canEdit
              ? 'Cambia el rol de un directivo o quítalo del equipo. Entrenadores y staff se gestionan desde Mi equipo.'
              : 'Directivos del equipo. Entrenadores y staff se gestionan desde Mi equipo.'
          }
          action={
            <Link href="/equipo" className={buttonClass('secondary', 'sm')}>
              <Users size={15} aria-hidden="true" />
              Mi equipo
            </Link>
          }
        >
          {directors.length ? (
            <RowList>
              {directors.map((member) => {
                const key = memberKey(member)
                const isEditing = roleEdit?.key === key
                const manageable = canEdit && member.role !== 'owner' && !member.divisionId
                const confirming = pending && memberKey(pending.member) === key
                return (
                  <ListRow
                    key={key}
                    round
                    initials={initialsOf(member.fullName)}
                    image={member.avatarUrl}
                    title={member.fullName}
                    meta={member.divisionName ?? undefined}
                    right={
                      <div className="flex items-center gap-2">
                        <Chip tone={member.role === 'owner' ? 'lime' : 'default'}>{member.roleLabel || roleLabels[member.role] || member.role}</Chip>
                        {manageable && !isEditing && (
                          <Button
                            size="sm"
                            onClick={() => {
                              setRoleEdit({ key, role: member.role })
                              setPending(null)
                              setMemberError('')
                            }}
                          >
                            Editar
                          </Button>
                        )}
                      </div>
                    }
                  >
                    {isEditing && roleEdit && !confirming && (
                      <div className="ax-drop-in mt-3 flex flex-col gap-3 rounded-[14px] border border-[var(--ax-line)] bg-[var(--ax-surface-raised)] p-3 sm:flex-row sm:items-end">
                        <div className="min-w-0 flex-1">
                          <SelectField label="Rol" value={roleEdit.role} onChange={(value) => setRoleEdit({ key, role: value })} options={memberRoleOptions} />
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <Button variant="ghost" onClick={() => setRoleEdit(null)}>
                            Cancelar
                          </Button>
                          <Button variant="danger" onClick={() => setPending({ kind: 'expel', member })}>
                            Quitar
                          </Button>
                          <Button variant="primary" disabled={roleEdit.role === member.role} onClick={() => setPending({ kind: 'role', member, newRole: roleEdit.role })}>
                            Guardar rol
                          </Button>
                        </div>
                      </div>
                    )}
                    {confirming && pending && (
                      <InlineConfirm
                        title={pending.kind === 'expel' ? `¿Quitar a ${member.fullName}?` : `¿Cambiar el rol de ${member.fullName}?`}
                        description={
                          pending.kind === 'expel'
                            ? 'Perderá este rol dentro del equipo.'
                            : `Pasará a tener el rol de ${memberRoleOptions.find((option) => option.value === pending.newRole)?.label ?? ''}.`
                        }
                        confirmLabel={pending.kind === 'expel' ? 'Quitar del equipo' : 'Cambiar rol'}
                        danger={pending.kind === 'expel'}
                        busy={memberBusy}
                        error={memberError}
                        onConfirm={() => void runMemberAction()}
                        onCancel={() => {
                          if (!memberBusy) {
                            setPending(null)
                            setMemberError('')
                          }
                        }}
                      />
                    )}
                  </ListRow>
                )
              })}
            </RowList>
          ) : (
            <Pending>No hay directivos registrados o no tienes permiso para verlos.</Pending>
          )}
        </Card>
        <Card title="Organización" description="Organización a la que está afiliado el equipo.">
          {team.organizationName ? (
            <RowList>
              <ListRow
                initials={initialsOf(team.organizationName)}
                image={team.organizationLogoUrl}
                title={team.organizationName}
                right={<Badge tone="success">Afiliado</Badge>}
              />
            </RowList>
          ) : (
            <Pending>Este equipo no está afiliado a una organización.</Pending>
          )}
        </Card>
      </CardRow>
      <TeamTreasurersCard
        teamId={team.id}
        canEdit={canEdit}
        // Solo el staff puede ser tesorero.
        members={Array.from(new Map(team.members.filter((m) => m.role === 'staff').map((m) => [m.userId, { userId: m.userId, fullName: m.fullName }])).values())}
      />
      <TeamAttendanceTakersCard
        teamId={team.id}
        // Candidatos: quien no puede pasar lista ya por su rol (la cuenta del equipo, directivos y entrenadores siempre pueden).
        members={Array.from(
          new Map(
            team.members
              .filter((m) => !['owner', 'directivo', 'entrenador'].includes(m.role) && !team.members.some((o) => o.userId === m.userId && ['owner', 'directivo', 'entrenador'].includes(o.role)))
              .map((m) => [m.userId, { userId: m.userId, fullName: m.fullName, roleLabel: m.roleLabel || roleLabels[m.role] || m.role }])
          ).values()
        )}
        // Directivos y entrenadores (sin la cuenta del equipo): se muestran como "Ya pueden por su rol". Si tiene los dos roles, se muestra directivo.
        alwaysCan={Array.from(
          new Map(
            [...team.members]
              .filter((m) => m.role === 'directivo' || m.role === 'entrenador')
              .sort((a, b) => (a.role === 'directivo' ? 0 : 1) - (b.role === 'directivo' ? 0 : 1))
              .reverse()
              .map((m) => [m.userId, { userId: m.userId, fullName: m.fullName, roleLabel: roleLabels[m.role] || m.role }])
          ).values()
        )}
        divisions={Array.from(new Map(team.members.filter((m) => m.divisionId && m.divisionName).map((m) => [m.divisionId!, { id: m.divisionId!, name: m.divisionName! }])).values())}
      />
      <TeamEventPermissionsCard teamId={team.id} />
    </>
  )
}
