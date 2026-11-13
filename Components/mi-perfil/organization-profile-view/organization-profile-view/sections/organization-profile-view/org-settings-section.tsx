import { CalendarDays, ExternalLink, Trophy } from 'lucide-react'
import Link from 'next/link'
import { buttonClass } from '../../../../../mi-equipo/ui'
import { Card, CardRow, ListRow, Pending, RowList, SaveStatus, SettingRow, Segmented, Switch } from '../../../../ui'
import { themeOptions } from '../../../../persona-profile-view/utils'
import type { Theme } from '../../../../../../lib/mi-perfil/types'
import type { OrganizationprofileviewVm } from '../../_hooks/organization-profile-view-vm'

// Sección "Configuración" del perfil de organización: visibilidad, preferencias y torneos.
export function OrgSettingsSection({ vm }: { vm: OrganizationprofileviewVm }) {
  const { organization, theme, noticesEnabled, visibilityStatus, preferenceStatus, isPublic, canEdit, changeVisibility, saveTheme, saveNotices } = vm
  return (
    <>
      <CardRow>
        <Card title="Visibilidad" description="Permite que la organización aparezca en la búsqueda pública. Se guarda al momento." action={<SaveStatus state={visibilityStatus.state} />}>
          <RowList>
            <SettingRow
              title="Perfil público"
              description="Otras cuentas podrán ver el perfil de la organización."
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
              title="Avisos de torneos"
              description="Recibe avisos de los torneos de la organización."
              right={<Switch label="Avisos de torneos" checked={noticesEnabled} onChange={(value) => void saveNotices(value)} />}
            />
          </RowList>
        </Card>
      </CardRow>
      <Card
        title="Torneos"
        description="Torneos creados por la organización. Se gestionan desde Eventos."
        action={
          <Link href="/eventos" className={buttonClass('secondary', 'sm')}>
            <CalendarDays size={15} aria-hidden="true" />
            Ir a Eventos
          </Link>
        }
      >
        {organization.tournaments.length ? (
          <RowList>
            {organization.tournaments.map((item) => (
              <ListRow
                key={item.id}
                icon={Trophy}
                title={item.name}
                meta={item.season ? `Temporada ${item.season}` : undefined}
                right={
                  <Link
                    href={`/torneos/ver/${item.id}`}
                    aria-label={`Ver ${item.name}`}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] text-[var(--ax-muted)] hover:bg-[var(--ax-hover)] hover:text-[var(--ax-text)]"
                  >
                    <ExternalLink size={16} aria-hidden="true" />
                  </Link>
                }
              />
            ))}
          </RowList>
        ) : (
          <Pending>La organización aún no tiene torneos.</Pending>
        )}
      </Card>
    </>
  )
}
