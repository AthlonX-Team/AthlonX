import { Lock } from 'lucide-react'
import { ConnectionsSection } from '../../../../connections-section/connections-section/connections-section'
import { SecurityCards } from '../../../../password-card'
import { Hint } from '../../../../ui'
import type { TeamprofileviewVm } from '../../_hooks/team-profile-view-vm'
import { TeamIdentitySection } from './team-identity-section'
import { TeamRolesSection } from './team-roles-section'
import { TeamSettingsSection } from './team-settings-section'

// Secciones del perfil de equipo: cada pestaña muestra su bloque.
export function TeamprofileviewBlock1({ vm }: { vm: TeamprofileviewVm }) {
  const { meta, canEdit, section } = vm
  return (
    <>
      {!canEdit && <Hint icon={Lock}>Solo el propietario y los directivos pueden editar el perfil del equipo.</Hint>}
      {section === 'identidad' && <TeamIdentitySection vm={vm} />}
      {section === 'roles' && <TeamRolesSection vm={vm} />}
      {section === 'configuracion' && <TeamSettingsSection vm={vm} />}
      {section === 'conexiones' && <ConnectionsSection accountType="equipo" accountId={vm.team.id} />}
      {section === 'seguridad' && <SecurityCards email={meta.email} />}
    </>
  )
}
