import { Globe2, Lock, Users } from 'lucide-react';
import { ImageUploadField } from '../../../../../image-upload-field/image-upload-field/image-upload-field';
import { imageFolders } from '../../../../../../lib/image-upload';
import { formatLastAccess, formatLongDate } from '../../../../../../lib/mi-perfil/utils-2';
import type { Theme, Visibility } from '../../../../../../lib/mi-perfil/types';
import { Badge } from '../../../../../mi-equipo/ui';
import { Avatar, Card, CardRow, Chip, DateField, Field, FieldGrid, FixedChip, Hint, ListRow, LockedField, Pending, PhoneField, ReadValue, RowList, SaveStatus, SelectField, SettingRow, Segmented, Switch, initialsOf } from '../../../../ui';
import { SecurityCards } from '../../../../password-card';
import { ConnectionsSection } from '../../../../connections-section/connections-section/connections-section';
import { DeleteAccountCard, SessionCard } from '../../../../delete-account-card';
import { PlanCard } from '../../../../plan-card';
import { bloodTypes, roleLabels, themeOptions, visibilityOptions } from '../../../utils';
import type { PersonaprofileviewVm } from '../../_hooks/persona-profile-view-vm';

export function PersonaprofileviewBlock1({ vm }: { vm: PersonaprofileviewVm }) {
  const { profile, theme, section, noticesEnabled, avatarUrl, photoError, meta, countries, editing, privacyStatus, preferenceStatus, firstName, setFirstName, lastName, setLastName, phone, setPhone, bloodType, setBloodType, birthDate, setBirthDate, allowInvitations, shareInjuries, privacy, tournaments, setTournaments, roles, setRoles, age, displayName, disabled, saveAvatar, changePrivacy, changeShareInjuries, changeInvitations, saveTheme, saveNotices } = vm
  return (
    <>
      {section === 'identidad' && (
              <>
                <Card title="Datos personales" description="Lo que se muestra públicamente depende de tu privacidad.">
                  <FieldGrid>
                    <Field label="Nombre" value={firstName} onChange={setFirstName} disabled={disabled} maxLength={60} />
                    <Field label="Apellido" value={lastName} onChange={setLastName} disabled={disabled} maxLength={60} />
                    <PhoneField label="Teléfono" value={phone} onChange={setPhone} disabled={disabled} countries={countries} />
                    <SelectField label="Tipo de sangre" value={bloodType} onChange={setBloodType} disabled={disabled} options={bloodTypes.map((type) => ({ value: type, label: type || 'Sin registrar' }))} />
                    <DateField label="Fecha de nacimiento" value={birthDate} onChange={setBirthDate} disabled={disabled} />
                    {editing ? <LockedField label="Edad" value={age === null ? '' : `${age} años`} /> : <ReadValue label="Edad" value={age === null ? '' : `${age} años`} />}
                  </FieldGrid>
                  <Hint icon={Lock}>{editing ? 'La edad se calcula desde tu fecha de nacimiento, que siempre es privada.' : 'Tu fecha de nacimiento siempre es privada. Decide quién ve tu teléfono y tu edad en Configuración.'}</Hint>
                </Card>
                <Card title="Foto de perfil" description="Se comprime en tu navegador antes de subirla. Sin foto se muestran tus iniciales.">
                  <div className="flex items-center gap-4">
                    <Avatar initials={initialsOf(displayName)} size={64} src={avatarUrl} />
                    <ImageUploadField label="Foto" value={avatarUrl} kind="avatar" folder={imageFolders.persona(profile.userId)} slot="avatar" onChange={(url) => void saveAvatar(url)} />
                  </div>
                  {photoError && <p role="alert" className="mt-2 text-xs text-red-200">{photoError}</p>}
                </Card>
              </>
            )}
      {section === 'participacion' && (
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
                              className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-sm font-semibold transition ${on ? 'border-[var(--ax-accent-line)] bg-[var(--ax-accent-soft)] text-[var(--ax-accent-text)]' : 'border-[var(--ax-line-strong)] text-[var(--ax-muted)] hover:border-[var(--ax-accent-text)]'}`}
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
                    {profile.teams.length ? <RowList>{profile.teams.map((team) => (
                      <ListRow key={`${team.id}-${team.role}`} initials={initialsOf(team.name)} image={team.logoUrl} title={team.name} meta={[team.discipline, team.athlonxCode].filter(Boolean).join(' · ')} right={<Badge>{team.roleLabel || roleLabels[team.role] || team.role}</Badge>} />
                    ))}</RowList> : <Pending>No participas en ningún equipo todavía.</Pending>}
                  </Card>
                  <Card title="Organizaciones" description="Organizaciones que te han vinculado.">
                    {profile.organizations.length ? <RowList>{profile.organizations.map((org) => (
                      <ListRow key={`${org.id}-${org.role}`} initials={initialsOf(org.name)} image={org.logoUrl} title={org.name} meta={org.athlonxCode} right={<Badge>{org.role === 'owner' ? 'Propietario' : roleLabels[org.role] ?? org.role}</Badge>} />
                    ))}</RowList> : <Pending>Sin organizaciones vinculadas.</Pending>}
                  </Card>
                </CardRow>
                <Card title="Torneos que supervisas" description={editing ? 'Elige qué torneos se muestran en tu perfil público. Lo que no marques queda privado.' : 'Pulsa Editar información para cambiar qué torneos se muestran en tu perfil público.'}>
                  {tournaments.length ? (
                    <RowList>
                      {tournaments.map((item, index) => (
                        <SettingRow
                          key={item.id}
                          title={item.name}
                          description={item.visible ? 'Visible en tu perfil público' : 'Oculto en tu perfil público'}
                          right={<Switch label={`Mostrar ${item.name}`} checked={item.visible} disabled={disabled} onChange={(checked) => setTournaments((current) => current.map((row, rowIndex) => (rowIndex === index ? { ...row, visible: checked } : row)))} />}
                        />
                      ))}
                    </RowList>
                  ) : <Pending>No supervisas torneos todavía.</Pending>}
                </Card>
              </>
            )}
      {section === 'configuracion' && (
              <CardRow>
                <Card title="Privacidad de mi perfil" description="Por defecto todo es privado, excepto lo que siempre es público. Los cambios se guardan al momento." action={<SaveStatus state={privacyStatus.state} />}>
                  <RowList>
                    <SettingRow title="Nombre, apellido y código" description="Siempre públicos para que te encuentren" right={<FixedChip icon={Globe2}>Siempre público</FixedChip>} />
                    <SettingRow title="Correo electrónico" description="Por defecto solo tú" right={<Segmented<Visibility> label="Visibilidad del correo" options={visibilityOptions} value={privacy.email} onChange={(value) => void changePrivacy('email', value)} />} />
                    <SettingRow title="Teléfono" description="Por defecto solo tú" right={<Segmented<Visibility> label="Visibilidad del teléfono" options={visibilityOptions} value={privacy.phone} onChange={(value) => void changePrivacy('phone', value)} />} />
                    <SettingRow title="Edad" description="Se calcula desde tu fecha de nacimiento" right={<Segmented<Visibility> label="Visibilidad de la edad" options={visibilityOptions} value={privacy.age} onChange={(value) => void changePrivacy('age', value)} />} />
                    <SettingRow title="Fecha de nacimiento" description="Siempre privada" right={<FixedChip icon={Lock}>Solo tú</FixedChip>} />
                    <SettingRow title="Tipo de sangre" description="Visible para ti y tu equipo" right={<FixedChip icon={Users}>Tú y tu equipo</FixedChip>} />
                    <SettingRow title="Historial de lesiones" description="El cuerpo técnico (entrenador, médico, fisio y staff) lo ve solo si lo activas. Se apaga si sales del equipo." right={<Switch label="Compartir mi historial de lesiones con el cuerpo técnico" checked={shareInjuries} onChange={(value) => void changeShareInjuries(value)} />} />
                  </RowList>
                </Card>
                <Card title="Preferencias" description="El tema y los avisos se aplican en cualquier dispositivo." action={<SaveStatus state={preferenceStatus.state} />}>
                  <RowList>
                    <SettingRow title="Tema de AthlonX" description="Se aplica a todas tus cuentas" right={<Segmented<Theme> label="Tema" options={themeOptions} value={theme} onChange={(value) => void saveTheme(value)} />} />
                    <SettingRow title="Permitir invitaciones de equipos" description="Los equipos pueden invitarte a su plantilla." right={<Switch label="Permitir invitaciones de equipos" checked={allowInvitations} onChange={(value) => void changeInvitations(value)} />} />
                    <SettingRow title="Avisos de partidos y torneos" description="Recibe avisos de tus calendarios." right={<Switch label="Avisos de partidos y torneos" checked={noticesEnabled} onChange={(value) => void saveNotices(value)} />} />
                  </RowList>
                </Card>
              </CardRow>
            )}
      {section === 'conexiones' && <ConnectionsSection />}
      {section === 'seguridad' && <SecurityCards email={meta.email} />}
      {section === 'cuenta' && (
              <>
                <PlanCard accountType="persona" accountId={profile.userId} />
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
