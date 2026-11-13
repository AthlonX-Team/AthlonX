import { Lock, Users } from 'lucide-react';
import Link from 'next/link';
import { ImageUploadField } from '../../../../../image-upload-field/image-upload-field/image-upload-field';
import { imageFolders } from '../../../../../../lib/image-upload';
import { normalizeHandle } from '../../../../../../lib/mi-perfil/utils-2';
import type { Theme } from '../../../../../../lib/mi-perfil/types';
import { Badge, Button, buttonClass } from '../../../../../mi-equipo/ui';
import { Card, CardRow, Chip, Field, FieldGrid, Hint, InlineConfirm, ListRow, Pending, PhoneField, RowList, SaveStatus, SelectField, SettingRow, Segmented, Switch, initialsOf } from '../../../../ui';
import { SecurityCards } from '../../../../password-card';
import { ConnectionsSection } from '../../../../connections-section/connections-section/connections-section';
import { themeOptions } from '../../../../persona-profile-view/utils';
import { TeamEventPermissionsCard } from '../../../../../equipo/team-plan/team-event-permissions-card';
import { TeamLimitMeters } from '../../../../../equipo/team-plan/team-limit-meters';
import { TeamTreasurersCard } from '../../../../../equipo/team-plan/team-treasurers-card';
import { ageLabels, descriptionCharLimit, genderLabels, levelLabels, memberKey, memberRoleOptions, roleLabels } from '../../../utils';
import type { TeamprofileviewVm } from '../../_hooks/team-profile-view-vm';

export function TeamprofileviewBlock1({ vm }: { vm: TeamprofileviewVm }) {
  const { team, disciplines, theme, section, noticesEnabled, meta, usage, countries, canEdit, editing, busy, visibilityStatus, preferenceStatus, name, setName, handle, setHandle, description, setDescription, city, setCity, country, setCountry, disciplineId, setDisciplineId, contactEmail, setContactEmail, contactPhone, setContactPhone, websiteUrl, setWebsiteUrl, isPublic, logoUrl, setLogoUrl, roleEdit, setRoleEdit, pending, setPending, memberBusy, memberError, setMemberError, initials, directors, disabled, changeVisibility, runMemberAction, saveTheme, saveNotices } = vm
  return (
    <>
      {!canEdit && <Hint icon={Lock}>Solo el propietario y los directivos pueden editar el perfil del equipo.</Hint>}
      {section === 'identidad' && (
              <>
                <Card title="Identidad del equipo" description="Estos datos aparecen en el perfil público del equipo.">
                  <FieldGrid columns={4}>
                    <Field label="Nombre" value={name} onChange={setName} disabled={disabled} maxLength={80} />
                    <Field label="Usuario público" value={disabled && handle ? `@${handle}` : handle} onChange={(value) => setHandle(normalizeHandle(value))} disabled={disabled} maxLength={30} hint={disabled ? undefined : 'Solo minúsculas, números, puntos y guiones bajos.'} />
                    <SelectField label="Disciplina" value={disciplineId} onChange={setDisciplineId} disabled={disabled} options={[{ value: '', label: 'Sin disciplina' }, ...disciplines.map((item) => ({ value: item.id, label: item.name }))]} />
                    <Field label="Ciudad" value={city} onChange={setCity} disabled={disabled} maxLength={60} />
                    <SelectField label="País" value={country} onChange={setCountry} disabled={disabled} options={countries.map((item) => ({ value: item.name, label: item.name }))} />
                    <Field label="Correo de contacto" type="email" value={contactEmail} onChange={setContactEmail} disabled={disabled} />
                    <PhoneField label="Teléfono de contacto" value={contactPhone} onChange={setContactPhone} disabled={disabled} countries={countries} />
                    <Field label="Sitio web" value={websiteUrl} onChange={setWebsiteUrl} disabled={disabled} />
                  </FieldGrid>
                </Card>
                <CardRow>
                  <Card title="Descripción" description={`Se muestra en el perfil público del equipo. Hasta ${descriptionCharLimit} caracteres.`}>
                    <Field label="Texto de descripción" as="textarea" value={description} onChange={setDescription} disabled={disabled} maxLength={descriptionCharLimit} placeholder="Cuenta la historia del equipo." />
                    {editing && <p className={`text-right text-xs ${description.length > descriptionCharLimit ? 'text-[var(--ax-danger-text)]' : 'text-[var(--ax-muted)]'}`}>{description.length} / {descriptionCharLimit} caracteres</p>}
                  </Card>
                  <Card title="Escudo" description="Opcional. Sin escudo se muestran las iniciales. Se cambia en modo edición y se guarda con el resto de los datos.">
                    <ImageUploadField label="Escudo" value={logoUrl || null} kind="avatar" folder={imageFolders.equipo(team.id)} slot="logo" disabled={!canEdit || !editing} hint={!canEdit ? 'Solo el propietario y los directivos cambian el escudo.' : !editing ? 'Para cambiar el escudo, pulsa Editar información.' : undefined} onChange={(url) => setLogoUrl(url ?? '')} />
                  </Card>
                </CardRow>
                <Card title="Divisiones" description="Cada división tiene su propio código AthlonX. Se gestionan desde Mi equipo." action={<Link href="/equipo" className={buttonClass('secondary', 'sm')}><Users size={15} aria-hidden="true" /><span className="hidden sm:inline">Gestionar en Mi equipo</span><span className="sm:hidden">Mi equipo</span></Link>}>
                  {team.divisions.length ? <RowList>{team.divisions.map((division) => (
                    <ListRow
                      key={division.id}
                      initials={initialsOf(division.name)}
                      title={division.name}
                      meta={[division.level && levelLabels[division.level], division.ageGroup && ageLabels[division.ageGroup], division.gender && genderLabels[division.gender], division.athlonxCode].filter(Boolean).join(' · ')}
                    />
                  ))}</RowList> : <Pending>Este equipo todavía no tiene divisiones.</Pending>}
                  {usage && <TeamLimitMeters usage={usage} keys={[['divisiones', 'Divisiones']]} />}
                </Card>
              </>
            )}
      {section === 'roles' && (
              <CardRow>
                <Card title="Directivos" description={canEdit ? 'Cambia el rol de un directivo o quítalo del equipo. Entrenadores y staff se gestionan desde Mi equipo.' : 'Directivos del equipo. Entrenadores y staff se gestionan desde Mi equipo.'} action={<Link href="/equipo" className={buttonClass('secondary', 'sm')}><Users size={15} aria-hidden="true" />Mi equipo</Link>}>
                  {directors.length ? <RowList>{directors.map((member) => {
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
                        right={<div className="flex items-center gap-2">
                          <Chip tone={member.role === 'owner' ? 'lime' : 'default'}>{member.roleLabel || roleLabels[member.role] || member.role}</Chip>
                          {manageable && !isEditing && <Button size="sm" onClick={() => { setRoleEdit({ key, role: member.role }); setPending(null); setMemberError('') }}>Editar</Button>}
                        </div>}
                      >
                        {isEditing && roleEdit && !confirming && (
                          <div className="ax-drop-in mt-3 flex flex-col gap-3 rounded-[14px] border border-[var(--ax-line)] bg-[var(--ax-surface-raised)] p-3 sm:flex-row sm:items-end">
                            <div className="min-w-0 flex-1"><SelectField label="Rol" value={roleEdit.role} onChange={(value) => setRoleEdit({ key, role: value })} options={memberRoleOptions} /></div>
                            <div className="flex flex-wrap gap-2">
                              <Button variant="ghost" onClick={() => setRoleEdit(null)}>Cancelar</Button>
                              <Button variant="danger" onClick={() => setPending({ kind: 'expel', member })}>Quitar</Button>
                              <Button variant="primary" disabled={roleEdit.role === member.role} onClick={() => setPending({ kind: 'role', member, newRole: roleEdit.role })}>Guardar rol</Button>
                            </div>
                          </div>
                        )}
                        {confirming && pending && (
                          <InlineConfirm
                            title={pending.kind === 'expel' ? `¿Quitar a ${member.fullName}?` : `¿Cambiar el rol de ${member.fullName}?`}
                            description={pending.kind === 'expel' ? 'Perderá este rol dentro del equipo.' : `Pasará a tener el rol de ${memberRoleOptions.find((option) => option.value === pending.newRole)?.label ?? ''}.`}
                            confirmLabel={pending.kind === 'expel' ? 'Quitar del equipo' : 'Cambiar rol'}
                            danger={pending.kind === 'expel'}
                            busy={memberBusy}
                            error={memberError}
                            onConfirm={() => void runMemberAction()}
                            onCancel={() => { if (!memberBusy) { setPending(null); setMemberError('') } }}
                          />
                        )}
                      </ListRow>
                    )
                  })}</RowList> : <Pending>No hay directivos registrados o no tienes permiso para verlos.</Pending>}
                </Card>
                <Card title="Organización" description="Organización a la que está afiliado el equipo.">
                  {team.organizationName ? <RowList><ListRow initials={initialsOf(team.organizationName)} image={team.organizationLogoUrl} title={team.organizationName} right={<Badge tone="success">Afiliado</Badge>} /></RowList> : <Pending>Este equipo no está afiliado a una organización.</Pending>}
                </Card>
              </CardRow>
            )}
      {section === 'roles' && (
              <>
                <TeamTreasurersCard teamId={team.id} canEdit={canEdit} members={Array.from(new Map(team.members.map((m) => [m.userId, { userId: m.userId, fullName: m.fullName }])).values())} />
                <TeamEventPermissionsCard teamId={team.id} />
              </>
            )}
      {section === 'configuracion' && (
              <CardRow>
                <Card title="Visibilidad" description="Define si el perfil del equipo aparece en la búsqueda pública. Se guarda al momento." action={<SaveStatus state={visibilityStatus.state} />}>
                  <RowList>
                    <SettingRow title="Perfil público" description="Otras cuentas podrán ver el perfil del equipo." right={<Switch label="Perfil público" checked={isPublic} disabled={!canEdit} onChange={(value) => void changeVisibility(value)} />} />
                  </RowList>
                </Card>
                <Card title="Preferencias" description="El tema y los avisos se aplican en cualquier dispositivo." action={<SaveStatus state={preferenceStatus.state} />}>
                  <RowList>
                    <SettingRow title="Tema de AthlonX" description="Se aplica a todas tus cuentas" right={<Segmented<Theme> label="Tema" options={themeOptions} value={theme} onChange={(value) => void saveTheme(value)} />} />
                    <SettingRow title="Avisos de partidos y torneos" description="Recibe avisos de los calendarios del equipo." right={<Switch label="Avisos de partidos y torneos" checked={noticesEnabled} onChange={(value) => void saveNotices(value)} />} />
                  </RowList>
                </Card>
              </CardRow>
            )}
      {section === 'conexiones' && <ConnectionsSection accountType="equipo" accountId={team.id} />}
      {section === 'seguridad' && <SecurityCards email={meta.email} />}
    </>
  )
}
