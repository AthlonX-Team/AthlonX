import { ConnectionsSection } from '../../../../connections-section/connections-section/connections-section'
import { DeleteAccountCard, SessionCard } from '../../../../delete-account-card'
import { SecurityCards } from '../../../../password-card'
import { Card, CardRow, FieldGrid, Hint, ReadValue } from '../../../../ui'
import { formatLastAccess, formatLongDate } from '../../../../../../lib/mi-perfil/utils-2'
import type { PersonaprofileviewVm } from '../../_hooks/persona-profile-view-vm'
import { PersonaIdentitySection } from './persona-identity-section'
import { PersonaParticipationSection } from './persona-participation-section'
import { PersonaSettingsSection } from './persona-settings-section'
import { PersonaSubscriptionSection } from './persona-subscription-section'

// Secciones del perfil de persona: cada pestaña muestra su bloque.
export function PersonaprofileviewBlock1({ vm }: { vm: PersonaprofileviewVm }) {
  const { profile, section, meta } = vm
  return (
    <>
      {section === 'identidad' && <PersonaIdentitySection vm={vm} />}
      {section === 'participacion' && <PersonaParticipationSection vm={vm} />}
      {section === 'configuracion' && <PersonaSettingsSection vm={vm} />}
      {section === 'suscripcion' && <PersonaSubscriptionSection vm={vm} />}
      {section === 'conexiones' && <ConnectionsSection />}
      {section === 'seguridad' && <SecurityCards email={meta.email} />}
      {section === 'cuenta' && (
        <>
          <Card title="Datos de la cuenta" description="Información de acceso. Solo tú la ves.">
            <FieldGrid>
              <ReadValue label="Correo de acceso" value={meta.email} />
              <ReadValue label="Tipo de cuenta" value="Persona" />
              <ReadValue label="Código AthlonX" value={profile.athlonxCode} copyable />
              <ReadValue label="Creado el" value={formatLongDate(meta.createdAt)} />
              <ReadValue label="Último acceso" value={formatLastAccess(meta.lastSignInAt)} />
            </FieldGrid>
            <Hint>El código AthlonX te identifica en la plataforma y no se puede cambiar.</Hint>
          </Card>
          <CardRow>
            <SessionCard />
            <DeleteAccountCard />
          </CardRow>
        </>
      )}
    </>
  )
}
