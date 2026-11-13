import type { Theme } from '../../../../../../lib/mi-perfil/types'
import { Card, CardRow, RowList, SaveStatus, SettingRow, Segmented, Switch } from '../../../../ui'
import { themeOptions } from '../../../../persona-profile-view/utils'
import type { TeamprofileviewVm } from '../../_hooks/team-profile-view-vm'

// Sección "Configuración" del perfil de equipo: visibilidad pública, tema y avisos.
export function TeamSettingsSection({ vm }: { vm: TeamprofileviewVm }) {
  const { theme, noticesEnabled, visibilityStatus, preferenceStatus, isPublic, canEdit, changeVisibility, saveTheme, saveNotices } = vm
  return (
    <CardRow>
      <Card
        title="Visibilidad"
        description="Define si el perfil del equipo aparece en la búsqueda pública. Se guarda al momento."
        action={<SaveStatus state={visibilityStatus.state} />}
      >
        <RowList>
          <SettingRow
            title="Perfil público"
            description="Otras cuentas podrán ver el perfil del equipo."
            right={<Switch label="Perfil público" checked={isPublic} disabled={!canEdit} onChange={(value) => void changeVisibility(value)} />}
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
            title="Avisos de partidos y torneos"
            description="Recibe avisos de los calendarios del equipo."
            right={<Switch label="Avisos de partidos y torneos" checked={noticesEnabled} onChange={(value) => void saveNotices(value)} />}
          />
        </RowList>
      </Card>
    </CardRow>
  )
}
