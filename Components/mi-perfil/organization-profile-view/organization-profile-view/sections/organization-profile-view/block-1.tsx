import { ImageUploadField } from '../../../../../image-upload-field/image-upload-field/image-upload-field';
import { imageFolders } from '../../../../../../lib/image-upload';
import { CalendarDays, ExternalLink, Lock, Trophy } from 'lucide-react';
import Link from 'next/link';
import { formatLastAccess, formatLongDate, normalizeHandle } from '../../../../../../lib/mi-perfil/utils-2';
import type { Theme } from '../../../../../../lib/mi-perfil/types';
import { buttonClass, cx } from '../../../../../mi-equipo/ui';
import { Card, CardRow, Chip, Field, FieldGrid, Hint, ListRow, Pending, PhoneField, ReadValue, RowList, SaveStatus, SelectField, SettingRow, Segmented, Switch, initialsOf } from '../../../../ui';
import { SecurityCards } from '../../../../password-card';
import { ConnectionsSection } from '../../../../connections-section/connections-section/connections-section';
import { SessionCard } from '../../../../delete-account-card';
import { PlanCard } from '../../../../plan-card';
import { OrgPlanLimits } from '../../../../org-plan-limits';
import { themeOptions } from '../../../../persona-profile-view/utils';
import { descriptionCharLimit, organizationTypes, roleLabel, socialNetworks } from '../../../utils';
import type { OrganizationprofileviewVm } from '../../_hooks/organization-profile-view-vm';

export function OrganizationprofileviewBlock1({ vm }: { vm: OrganizationprofileviewVm }) {
  const { organization, disciplines, theme, section, noticesEnabled, meta, countries, canEdit, editing, visibilityStatus, preferenceStatus, name, setName, type, setType, handle, setHandle, country, setCountry, city, setCity, description, setDescription, contactEmail, setContactEmail, contactPhone, setContactPhone, websiteUrl, setWebsiteUrl, socialLinks, setSocialLinks, isPublic, disciplineIds, disabled, toggleDiscipline, changeLogo, changeVisibility, saveTheme, saveNotices } = vm
  return (
    <>
      {!canEdit && <Hint icon={Lock}>Solo el propietario y los directivos pueden editar el perfil de la organización.</Hint>}
      {section === 'identidad' && (
              <>
                <Card title="Identidad de la organización" description="Estos datos aparecen en el perfil público de la organización.">
                  <FieldGrid>
                    <Field label="Nombre de la organización" value={name} onChange={setName} disabled={disabled} maxLength={100} />
                    <Field label="Nombre de usuario" value={disabled && handle ? `@${handle}` : handle} onChange={(value) => setHandle(normalizeHandle(value))} disabled={disabled} maxLength={30} hint={disabled ? undefined : 'Solo minúsculas, números, puntos y guiones bajos.'} />
                    <SelectField label="Tipo de organización" value={type} onChange={setType} disabled={disabled} options={organizationTypes.map(([value, label]) => ({ value, label }))} />
                    <SelectField label="País" value={country} onChange={setCountry} disabled={disabled} options={countries.map((item) => ({ value: item.name, label: item.name }))} />
                    <Field label="Ciudad" value={city} onChange={setCity} disabled={disabled} maxLength={60} />
                    <ReadValue label="Código AthlonX" value={organization.athlonxCode} copyable />
                  </FieldGrid>
                  <div className="flex items-center gap-4 border-t border-[var(--ax-line)] pt-4">
                    <span aria-hidden="true" className={`flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-[14px] font-display text-[28px] text-[var(--ax-on-accent)] ${organization.logoUrl ? '' : 'bg-[var(--ax-accent)]'}`}>{organization.logoUrl ? <img src={organization.logoUrl} alt="" className="h-full w-full object-cover" /> : (initialsOf(name) || 'AX')}</span>
                    <div className="min-w-0 space-y-2">
                      <ImageUploadField label="Logotipo" value={organization.logoUrl} kind="avatar" folder={imageFolders.organizacion(organization.id)} slot="logo" disabled={!canEdit} hint="Cuadrado. Se comprime en tu navegador antes de subirlo." onChange={(url) => void changeLogo(url)} />
                    </div>
                  </div>
                </Card>
                <CardRow>
                  <Card title="Descripción" description={`Se muestra en el perfil público. Hasta ${descriptionCharLimit} caracteres.`}>
                    <Field label="Texto de descripción" as="textarea" value={description} onChange={setDescription} disabled={disabled} maxLength={descriptionCharLimit} />
                    {editing && <p className={`text-right text-xs ${description.length > descriptionCharLimit ? 'text-[var(--ax-danger-text)]' : 'text-[var(--ax-muted)]'}`}>{description.length} / {descriptionCharLimit} caracteres</p>}
                  </Card>
                  <Card title="Disciplinas" description={editing ? 'Toca para activar o quitar una disciplina. Cada torneo indica su modalidad.' : 'Disciplinas en las que trabaja la organización. Cada torneo indica su modalidad.'}>
                    <div className="flex flex-wrap gap-2">
                      {disciplines.length ? disciplines.filter((item) => editing || disciplineIds.includes(item.id)).map((item) => {
                        const active = disciplineIds.includes(item.id)
                        return editing
                          ? <button key={item.id} type="button" aria-pressed={active} onClick={() => toggleDiscipline(item.id)} className={cx('inline-flex h-8 cursor-pointer items-center rounded-full px-3 text-[13px] font-semibold transition-colors duration-150', active ? 'bg-[var(--ax-accent-soft)] text-[var(--ax-accent-text)]' : 'border border-[var(--ax-line-strong)] text-[var(--ax-text-secondary)] hover:border-[var(--ax-accent-text)]')}>{item.name}</button>
                          : <Chip key={item.id} tone="lime">{item.name}</Chip>
                      }) : <Pending>No hay disciplinas activas disponibles.</Pending>}
                      {!editing && disciplines.length > 0 && !disciplineIds.length && <Pending>Todavía no elegiste disciplinas.</Pending>}
                    </div>
                  </Card>
                </CardRow>
                <CardRow>
                  <Card title="Contacto institucional" description="Correo oficial y medios de contacto de la organización.">
                    <div className="space-y-4">
                      <Field label="Correo institucional" type="email" value={contactEmail} onChange={setContactEmail} disabled={disabled} />
                      <PhoneField label="Teléfono de contacto" value={contactPhone} onChange={setContactPhone} disabled={disabled} countries={countries} />
                      <Field label="Sitio web" value={websiteUrl} onChange={setWebsiteUrl} disabled={disabled} />
                    </div>
                  </Card>
                  <Card title="Redes sociales" description="Se muestran en el perfil público. Escribe el enlace completo, por ejemplo https://instagram.com/tu_cuenta.">
                    <div className="grid gap-4 sm:grid-cols-2">
                      {socialNetworks.map((network) => (
                        <Field key={network.key} label={network.label} value={socialLinks[network.key] ?? ''} onChange={(value) => setSocialLinks((current) => ({ ...current, [network.key]: value }))} disabled={disabled} />
                      ))}
                      <PhoneField label="WhatsApp" value={socialLinks.whatsapp ?? ''} onChange={(value) => setSocialLinks((current) => ({ ...current, whatsapp: value }))} disabled={disabled} countries={countries} />
                    </div>
                  </Card>
                </CardRow>
              </>
            )}
      {section === 'equipos' && <OrgPlanLimits organizationId={organization.id} />}
      {section === 'equipos' && (
              <CardRow>
                <Card title="Equipos afiliados" description="Equipos oficiales vinculados a esta organización.">
                  {organization.teams.length ? <RowList>{organization.teams.map((team) => (
                    <ListRow key={team.id} initials={initialsOf(team.name)} image={team.logoUrl} title={team.name} meta={team.athlonxCode} right={<Link href={`/equipos/${team.id}`} aria-label={`Ver ${team.name}`} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] text-[var(--ax-muted)] hover:bg-[var(--ax-hover)] hover:text-[var(--ax-text)]"><ExternalLink size={16} aria-hidden="true" /></Link>} />
                  ))}</RowList> : <Pending>Aún no hay equipos oficiales afiliados.</Pending>}
                </Card>
                <Card title="Directivos" description="Personas con permisos de administración en la organización.">
                  {organization.directivos.length ? <RowList>{organization.directivos.map((person) => (
                    <ListRow key={person.userId} round initials={initialsOf(person.fullName)} image={person.avatarUrl} title={person.fullName} right={<Chip tone={person.role === 'owner' ? 'lime' : 'default'}>{roleLabel(person.role)}</Chip>} />
                  ))}</RowList> : <Pending>Sin directivos activos.</Pending>}
                </Card>
              </CardRow>
            )}
      {section === 'configuracion' && (
              <>
                <CardRow>
                  <Card title="Visibilidad" description="Permite que la organización aparezca en la búsqueda pública. Se guarda al momento." action={<SaveStatus state={visibilityStatus.state} />}>
                    <RowList>
                      <SettingRow title="Perfil público" description="Otras cuentas podrán ver el perfil de la organización." right={<Switch label="Perfil público" checked={isPublic} disabled={!canEdit} onChange={(value) => void changeVisibility(value)} />} />
                    </RowList>
                  </Card>
                  <Card title="Preferencias" description="El tema y los avisos se aplican en cualquier dispositivo." action={<SaveStatus state={preferenceStatus.state} />}>
                    <RowList>
                      <SettingRow title="Tema de AthlonX" description="Se aplica a todas tus cuentas" right={<Segmented<Theme> label="Tema" options={themeOptions} value={theme} onChange={(value) => void saveTheme(value)} />} />
                      <SettingRow title="Avisos de torneos" description="Recibe avisos de los torneos de la organización." right={<Switch label="Avisos de torneos" checked={noticesEnabled} onChange={(value) => void saveNotices(value)} />} />
                    </RowList>
                  </Card>
                </CardRow>
                <Card title="Torneos" description="Torneos creados por la organización. Se gestionan desde Eventos." action={<Link href="/eventos" className={buttonClass('secondary', 'sm')}><CalendarDays size={15} aria-hidden="true" />Ir a Eventos</Link>}>
                  {organization.tournaments.length ? <RowList>{organization.tournaments.map((item) => (
                    <ListRow key={item.id} icon={Trophy} title={item.name} meta={item.season ? `Temporada ${item.season}` : undefined} right={<Link href={`/torneos/ver/${item.id}`} aria-label={`Ver ${item.name}`} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] text-[var(--ax-muted)] hover:bg-[var(--ax-hover)] hover:text-[var(--ax-text)]"><ExternalLink size={16} aria-hidden="true" /></Link>} />
                  ))}</RowList> : <Pending>La organización aún no tiene torneos.</Pending>}
                </Card>
              </>
            )}
      {section === 'conexiones' && <ConnectionsSection accountType="organizacion" accountId={organization.id} />}
      {section === 'seguridad' && <SecurityCards email={meta.email} />}
      {section === 'cuenta' && (
              <>
                <PlanCard accountType="organizacion" accountId={organization.id} />
                <Card title="Datos de la cuenta" description="Información de acceso. Solo el dueño de la cuenta la ve.">
                  <FieldGrid>
                    <ReadValue label="Correo de acceso" value={meta.email} />
                    <ReadValue label="Tipo de cuenta" value="Organización" />
                    <ReadValue label="Código AthlonX" value={organization.athlonxCode} copyable />
                    <ReadValue label="Torneos" value={`${organization.tournaments.length} ${organization.tournaments.length === 1 ? 'torneo' : 'torneos'}`} />
                    <ReadValue label="Último acceso" value={formatLastAccess(meta.lastSignInAt)} />
                    <ReadValue label="Creado el" value={formatLongDate(meta.createdAt)} />
                  </FieldGrid>
                  <Hint>El código AthlonX identifica a la organización y no se puede cambiar.</Hint>
                </Card>
                <CardRow>
                  <SessionCard />
                  <Card title="Eliminar cuenta" description="Las cuentas de organización no se pueden eliminar desde AthlonX.">
                    <Hint icon={Lock}>Sus equipos afiliados, torneos y directivos dependen de la organización. Si necesitas cerrarla, <Link href="/contactanos" className="font-semibold text-[var(--ax-accent-text)] underline underline-offset-4">escríbenos</Link>.</Hint>
                  </Card>
                </CardRow>
              </>
            )}
    </>
  )
}
