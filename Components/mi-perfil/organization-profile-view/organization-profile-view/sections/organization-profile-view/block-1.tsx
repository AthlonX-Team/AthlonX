import { ExternalLink, Lock } from 'lucide-react'
import Link from 'next/link'
import { formatLastAccess, formatLongDate } from '../../../../../../lib/mi-perfil/utils-2'
import { Card, CardRow, Chip, FieldGrid, Hint, ListRow, Pending, ReadValue, RowList, initialsOf } from '../../../../ui'
import { SecurityCards } from '../../../../password-card'
import { ConnectionsSection } from '../../../../connections-section/connections-section/connections-section'
import { SessionCard } from '../../../../delete-account-card'
import { PlanCard } from '../../../../plan-card'
import { OrgPlanLimits } from '../../../../org-plan-limits'
import { roleLabel } from '../../../utils'
import type { OrganizationprofileviewVm } from '../../_hooks/organization-profile-view-vm'
import { OrgIdentitySection } from './org-identity-section'
import { OrgSettingsSection } from './org-settings-section'

// Secciones del perfil de organización: cada pestaña muestra su bloque.
export function OrganizationprofileviewBlock1({ vm }: { vm: OrganizationprofileviewVm }) {
  const { organization, meta, canEdit, section } = vm
  return (
    <>
      {!canEdit && <Hint icon={Lock}>Solo el propietario y los directivos pueden editar el perfil de la organización.</Hint>}
      {section === 'identidad' && <OrgIdentitySection vm={vm} />}
      {section === 'equipos' && <OrgPlanLimits organizationId={organization.id} />}
      {section === 'equipos' && (
        <CardRow>
          <Card title="Equipos afiliados" description="Equipos oficiales vinculados a esta organización.">
            {organization.teams.length ? (
              <RowList>
                {organization.teams.map((team) => (
                  <ListRow
                    key={team.id}
                    initials={initialsOf(team.name)}
                    image={team.logoUrl}
                    title={team.name}
                    meta={team.athlonxCode}
                    right={
                      <Link
                        href={`/equipos/${team.id}`}
                        aria-label={`Ver ${team.name}`}
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] text-[var(--ax-muted)] hover:bg-[var(--ax-hover)] hover:text-[var(--ax-text)]"
                      >
                        <ExternalLink size={16} aria-hidden="true" />
                      </Link>
                    }
                  />
                ))}
              </RowList>
            ) : (
              <Pending>Aún no hay equipos oficiales afiliados.</Pending>
            )}
          </Card>
          <Card title="Directivos" description="Personas con permisos de administración en la organización.">
            {organization.directivos.length ? (
              <RowList>
                {organization.directivos.map((person) => (
                  <ListRow
                    key={person.userId}
                    round
                    initials={initialsOf(person.fullName)}
                    image={person.avatarUrl}
                    title={person.fullName}
                    right={<Chip tone={person.role === 'owner' ? 'lime' : 'default'}>{roleLabel(person.role)}</Chip>}
                  />
                ))}
              </RowList>
            ) : (
              <Pending>Sin directivos activos.</Pending>
            )}
          </Card>
        </CardRow>
      )}
      {section === 'configuracion' && <OrgSettingsSection vm={vm} />}
      {section === 'conexiones' && <ConnectionsSection accountType="organizacion" accountId={organization.id} />}
      {section === 'seguridad' && <SecurityCards email={meta.email} />}
      {section === 'suscripcion' && <PlanCard accountType="organizacion" accountId={organization.id} />}
      {section === 'cuenta' && (
        <>
          <Card title="Datos de la cuenta" description="Información de acceso. Solo el dueño de la cuenta la ve.">
            <FieldGrid>
              <ReadValue label="Correo de acceso" value={meta.email} />
              <ReadValue label="Tipo de cuenta" value="Organización" />
              <ReadValue label="Código AthlonX" value={organization.athlonxCode} copyable />
              <ReadValue
                label="Torneos"
                value={`${organization.tournaments.length} ${organization.tournaments.length === 1 ? 'torneo' : 'torneos'}`}
              />
              <ReadValue label="Último acceso" value={formatLastAccess(meta.lastSignInAt)} />
              <ReadValue label="Creado el" value={formatLongDate(meta.createdAt)} />
            </FieldGrid>
            <Hint>El código AthlonX identifica a la organización y no se puede cambiar.</Hint>
          </Card>
          <CardRow>
            <SessionCard />
            <Card title="Eliminar cuenta" description="Las cuentas de organización no se pueden eliminar desde AthlonX.">
              <Hint icon={Lock}>
                Sus equipos afiliados, torneos y directivos dependen de la organización. Si necesitas cerrarla,{' '}
                <Link href="/contactanos" className="font-semibold text-[var(--ax-accent-text)] underline underline-offset-4">
                  escríbenos
                </Link>
                .
              </Hint>
            </Card>
          </CardRow>
        </>
      )}
    </>
  )
}
