import { ImageUploadField } from '../../../../../image-upload-field/image-upload-field/image-upload-field'
import { imageFolders } from '../../../../../../lib/image-upload'
import { normalizeHandle } from '../../../../../../lib/mi-perfil/utils-2'
import { cx } from '../../../../../mi-equipo/ui'
import { Card, CardRow, Chip, Field, FieldGrid, Pending, PhoneField, ReadValue, SelectField, initialsOf } from '../../../../ui'
import { descriptionCharLimit, organizationTypes, socialNetworks } from '../../../utils'
import type { OrganizationprofileviewVm } from '../../_hooks/organization-profile-view-vm'

// Sección "Identidad" del perfil de organización: datos públicos, descripción, disciplinas y contacto.
export function OrgIdentitySection({ vm }: { vm: OrganizationprofileviewVm }) {
  const {
    organization,
    countries,
    editing,
    name,
    setName,
    type,
    setType,
    handle,
    setHandle,
    country,
    setCountry,
    city,
    setCity,
    description,
    setDescription,
    contactEmail,
    setContactEmail,
    contactPhone,
    setContactPhone,
    websiteUrl,
    setWebsiteUrl,
    socialLinks,
    setSocialLinks,
    disciplines,
    disciplineIds,
    disabled,
    toggleDiscipline,
    canEdit,
    changeLogo,
  } = vm
  return (
    <>
      <Card title="Identidad de la organización" description="Estos datos aparecen en el perfil público de la organización.">
        <FieldGrid>
          <Field label="Nombre de la organización" value={name} onChange={setName} disabled={disabled} maxLength={100} />
          <Field
            label="Nombre de usuario"
            value={disabled && handle ? `@${handle}` : handle}
            onChange={(value) => setHandle(normalizeHandle(value))}
            disabled={disabled}
            maxLength={30}
            hint={disabled ? undefined : 'Solo minúsculas, números, puntos y guiones bajos.'}
          />
          <SelectField label="Tipo de organización" value={type} onChange={setType} disabled={disabled} options={organizationTypes.map(([value, label]) => ({ value, label }))} />
          <SelectField label="País" value={country} onChange={setCountry} disabled={disabled} options={countries.map((item) => ({ value: item.name, label: item.name }))} />
          <Field label="Ciudad" value={city} onChange={setCity} disabled={disabled} maxLength={60} />
          <ReadValue label="Código AthlonX" value={organization.athlonxCode} copyable />
        </FieldGrid>
        <div className="flex items-center gap-4 border-t border-[var(--ax-line)] pt-4">
          <span
            aria-hidden="true"
            className={cx(
              'flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-[14px] font-display text-[28px] text-[var(--ax-on-accent)]',
              organization.logoUrl ? '' : 'bg-[var(--ax-accent)]'
            )}
          >
            {organization.logoUrl ? <img src={organization.logoUrl} alt="" className="h-full w-full object-cover" /> : initialsOf(name) || 'AX'}
          </span>
          <div className="min-w-0 space-y-2">
            <ImageUploadField
              label="Logotipo"
              value={organization.logoUrl}
              kind="avatar"
              folder={imageFolders.organizacion(organization.id)}
              slot="logo"
              disabled={!canEdit}
              hint="Cuadrado. Se comprime en tu navegador antes de subirlo."
              onChange={(url) => void changeLogo(url)}
            />
          </div>
        </div>
      </Card>
      <CardRow>
        <Card title="Descripción" description={`Se muestra en el perfil público. Hasta ${descriptionCharLimit} caracteres.`}>
          <Field label="Texto de descripción" as="textarea" value={description} onChange={setDescription} disabled={disabled} maxLength={descriptionCharLimit} />
          {editing && (
            <p className={`text-right text-xs ${description.length > descriptionCharLimit ? 'text-[var(--ax-danger-text)]' : 'text-[var(--ax-muted)]'}`}>
              {description.length} / {descriptionCharLimit} caracteres
            </p>
          )}
        </Card>
        <Card
          title="Disciplinas"
          description={
            editing
              ? 'Toca para activar o quitar una disciplina. Cada torneo indica su modalidad.'
              : 'Disciplinas en las que trabaja la organización. Cada torneo indica su modalidad.'
          }
        >
          <div className="flex flex-wrap gap-2">
            {disciplines.length ? (
              disciplines
                .filter((item) => editing || disciplineIds.includes(item.id))
                .map((item) => {
                  const active = disciplineIds.includes(item.id)
                  return editing ? (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => toggleDiscipline(item.id)}
                      className={cx(
                        'inline-flex h-8 cursor-pointer items-center rounded-full px-3 text-[13px] font-semibold transition-colors duration-150',
                        active
                          ? 'bg-[var(--ax-accent-soft)] text-[var(--ax-accent-text)]'
                          : 'border border-[var(--ax-line-strong)] text-[var(--ax-text-secondary)] hover:border-[var(--ax-accent-text)]'
                      )}
                    >
                      {item.name}
                    </button>
                  ) : (
                    <Chip key={item.id} tone="lime">
                      {item.name}
                    </Chip>
                  )
                })
            ) : (
              <Pending>No hay disciplinas activas disponibles.</Pending>
            )}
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
              <Field
                key={network.key}
                label={network.label}
                value={socialLinks[network.key] ?? ''}
                onChange={(value) => setSocialLinks((current) => ({ ...current, [network.key]: value }))}
                disabled={disabled}
              />
            ))}
            <PhoneField
              label="WhatsApp"
              value={socialLinks.whatsapp ?? ''}
              onChange={(value) => setSocialLinks((current) => ({ ...current, whatsapp: value }))}
              disabled={disabled}
              countries={countries}
            />
          </div>
        </Card>
      </CardRow>
    </>
  )
}
