import Link from 'next/link'
import { Users } from 'lucide-react'
import { ImageUploadField } from '../../../../../image-upload-field/image-upload-field/image-upload-field'
import { imageFolders } from '../../../../../../lib/image-upload'
import { normalizeHandle } from '../../../../../../lib/mi-perfil/utils-2'
import { buttonClass } from '../../../../../mi-equipo/ui'
import { Card, CardRow, Field, FieldGrid, ListRow, Pending, PhoneField, RowList, SelectField, initialsOf } from '../../../../ui'
import { TeamLimitMeters } from '../../../../../equipo/team-plan/team-limit-meters'
import { ageLabels, descriptionCharLimit, genderLabels, levelLabels } from '../../../utils'
import type { TeamprofileviewVm } from '../../_hooks/team-profile-view-vm'

// Sección "Identidad" del perfil de equipo: datos públicos, descripción, escudo y divisiones.
export function TeamIdentitySection({ vm }: { vm: TeamprofileviewVm }) {
  const {
    team,
    disciplines,
    usage,
    countries,
    canEdit,
    editing,
    name,
    setName,
    handle,
    setHandle,
    description,
    setDescription,
    city,
    setCity,
    country,
    setCountry,
    disciplineId,
    setDisciplineId,
    contactEmail,
    setContactEmail,
    contactPhone,
    setContactPhone,
    websiteUrl,
    setWebsiteUrl,
    logoUrl,
    setLogoUrl,
    disabled,
  } = vm
  return (
    <>
      <Card title="Identidad del equipo" description="Estos datos aparecen en el perfil público del equipo.">
        <FieldGrid columns={4}>
          <Field label="Nombre" value={name} onChange={setName} disabled={disabled} maxLength={80} />
          <Field
            label="Usuario público"
            value={disabled && handle ? `@${handle}` : handle}
            onChange={(value) => setHandle(normalizeHandle(value))}
            disabled={disabled}
            maxLength={30}
            hint={disabled ? undefined : 'Solo minúsculas, números, puntos y guiones bajos.'}
          />
          <SelectField
            label="Disciplina"
            value={disciplineId}
            onChange={setDisciplineId}
            disabled={disabled}
            options={[{ value: '', label: 'Sin disciplina' }, ...disciplines.map((item) => ({ value: item.id, label: item.name }))]}
          />
          <Field label="Ciudad" value={city} onChange={setCity} disabled={disabled} maxLength={60} />
          <SelectField label="País" value={country} onChange={setCountry} disabled={disabled} options={countries.map((item) => ({ value: item.name, label: item.name }))} />
          <Field label="Correo de contacto" type="email" value={contactEmail} onChange={setContactEmail} disabled={disabled} />
          <PhoneField label="Teléfono de contacto" value={contactPhone} onChange={setContactPhone} disabled={disabled} countries={countries} />
          <Field label="Sitio web" value={websiteUrl} onChange={setWebsiteUrl} disabled={disabled} />
        </FieldGrid>
      </Card>
      <CardRow>
        <Card title="Descripción" description={`Se muestra en el perfil público del equipo. Hasta ${descriptionCharLimit} caracteres.`}>
          <Field
            label="Texto de descripción"
            as="textarea"
            value={description}
            onChange={setDescription}
            disabled={disabled}
            maxLength={descriptionCharLimit}
            placeholder="Cuenta la historia del equipo."
          />
          {editing && (
            <p className={`text-right text-xs ${description.length > descriptionCharLimit ? 'text-[var(--ax-danger-text)]' : 'text-[var(--ax-muted)]'}`}>
              {description.length} / {descriptionCharLimit} caracteres
            </p>
          )}
        </Card>
        <Card
          title="Escudo"
          description="Opcional. Sin escudo se muestran las iniciales. Se cambia en modo edición y se guarda con el resto de los datos."
        >
          <ImageUploadField
            label="Escudo"
            value={logoUrl || null}
            kind="avatar"
            folder={imageFolders.equipo(team.id)}
            slot="logo"
            disabled={!canEdit || !editing}
            hint={!canEdit ? 'Solo el propietario y los directivos cambian el escudo.' : !editing ? 'Para cambiar el escudo, pulsa Editar información.' : undefined}
            onChange={(url) => setLogoUrl(url ?? '')}
          />
        </Card>
      </CardRow>
      <Card
        title="Divisiones"
        description="Cada división tiene su propio código AthlonX. Se gestionan desde Mi equipo."
        action={
          <Link href="/equipo" className={buttonClass('secondary', 'sm')}>
            <Users size={15} aria-hidden="true" />
            <span className="hidden sm:inline">Gestionar en Mi equipo</span>
            <span className="sm:hidden">Mi equipo</span>
          </Link>
        }
      >
        {team.divisions.length ? (
          <RowList>
            {team.divisions.map((division) => (
              <ListRow
                key={division.id}
                initials={initialsOf(division.name)}
                title={division.name}
                meta={[division.level && levelLabels[division.level], division.ageGroup && ageLabels[division.ageGroup], division.gender && genderLabels[division.gender], division.athlonxCode]
                  .filter(Boolean)
                  .join(' · ')}
              />
            ))}
          </RowList>
        ) : (
          <Pending>Este equipo todavía no tiene divisiones.</Pending>
        )}
        {usage && <TeamLimitMeters usage={usage} keys={[['divisiones', 'Divisiones']]} />}
      </Card>
    </>
  )
}
