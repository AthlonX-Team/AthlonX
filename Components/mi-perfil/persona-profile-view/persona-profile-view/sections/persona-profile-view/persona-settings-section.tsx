import { Globe2, Lock, Users } from 'lucide-react'
import type { Theme, Visibility } from '../../../../../../lib/mi-perfil/types'
import { Card, CardRow, FixedChip, RowList, SaveStatus, SettingRow, Segmented, Switch } from '../../../../ui'
import { themeOptions, visibilityOptions } from '../../../utils'
import type { PersonaprofileviewVm } from '../../_hooks/persona-profile-view-vm'

// Sección "Configuración": privacidad del perfil, tema, invitaciones y avisos.
export function PersonaSettingsSection({ vm }: { vm: PersonaprofileviewVm }) {
  const { theme, noticesEnabled, privacyStatus, preferenceStatus, privacy, shareInjuries, allowInvitations, changePrivacy, changeShareInjuries, changeInvitations, saveTheme, saveNotices } = vm
  return (
    <CardRow>
      <Card
        title="Privacidad de mi perfil"
        description="Por defecto todo es privado, excepto lo que siempre es público. Los cambios se guardan al momento."
        action={<SaveStatus state={privacyStatus.state} />}
      >
        <RowList>
          <SettingRow title="Nombre, apellido y código" description="Siempre públicos para que te encuentren" right={<FixedChip icon={Globe2}>Siempre público</FixedChip>} />
          <SettingRow
            title="Correo electrónico"
            description="Por defecto solo tú"
            right={
              <Segmented<Visibility>
                label="Visibilidad del correo"
                options={visibilityOptions}
                value={privacy.email}
                onChange={(value) => void changePrivacy('email', value)}
              />
            }
          />
          <SettingRow
            title="Teléfono"
            description="Por defecto solo tú"
            right={
              <Segmented<Visibility>
                label="Visibilidad del teléfono"
                options={visibilityOptions}
                value={privacy.phone}
                onChange={(value) => void changePrivacy('phone', value)}
              />
            }
          />
          <SettingRow
            title="Edad"
            description="Se calcula desde tu fecha de nacimiento"
            right={
              <Segmented<Visibility> label="Visibilidad de la edad" options={visibilityOptions} value={privacy.age} onChange={(value) => void changePrivacy('age', value)} />
            }
          />
          <SettingRow title="Fecha de nacimiento" description="Siempre privada" right={<FixedChip icon={Lock}>Solo tú</FixedChip>} />
          <SettingRow title="Tipo de sangre" description="Visible para ti y tu equipo" right={<FixedChip icon={Users}>Tú y tu equipo</FixedChip>} />
          <SettingRow
            title="Historial de lesiones"
            description="El cuerpo técnico (entrenador, médico, fisio y staff) lo ve solo si lo activas. Se apaga si sales del equipo."
            right={
              <Switch
                label="Compartir mi historial de lesiones con el cuerpo técnico"
                checked={shareInjuries}
                onChange={(value) => void changeShareInjuries(value)}
              />
            }
          />
        </RowList>
      </Card>
      <Card title="Preferencias" description="El tema y los avisos se aplican en cualquier dispositivo." action={<SaveStatus state={preferenceStatus.state} />}>
        <RowList>
          <SettingRow
            title="Tema de AthlonX"
            description="Se aplica a todas tus cuentas"
            right={<Segmented<Theme> label="Tema" options={themeOptions} value={theme} onChange={(value) => void saveTheme(value)} />}
          />
          <SettingRow
            title="Permitir invitaciones de equipos"
            description="Los equipos pueden invitarte a su plantilla."
            right={<Switch label="Permitir invitaciones de equipos" checked={allowInvitations} onChange={(value) => void changeInvitations(value)} />}
          />
          <SettingRow
            title="Avisos de partidos y torneos"
            description="Recibe avisos de tus calendarios."
            right={<Switch label="Avisos de partidos y torneos" checked={noticesEnabled} onChange={(value) => void saveNotices(value)} />}
          />
        </RowList>
      </Card>
    </CardRow>
  )
}
