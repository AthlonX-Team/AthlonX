import { Lock } from 'lucide-react'
import { ImageUploadField } from '../../../../../image-upload-field/image-upload-field/image-upload-field'
import { imageFolders } from '../../../../../../lib/image-upload'
import { Avatar, Card, DateField, Field, FieldGrid, Hint, LockedField, PhoneField, ReadValue, SelectField, initialsOf } from '../../../../ui'
import { bloodTypes } from '../../../utils'
import type { PersonaprofileviewVm } from '../../_hooks/persona-profile-view-vm'

// Sección "Identidad" del perfil de persona: datos personales y foto.
export function PersonaIdentitySection({ vm }: { vm: PersonaprofileviewVm }) {
  const {
    profile,
    editing,
    firstName,
    setFirstName,
    lastName,
    setLastName,
    phone,
    setPhone,
    address,
    setAddress,
    addressCity,
    setAddressCity,
    addressProvince,
    setAddressProvince,
    addressCountry,
    setAddressCountry,
    bloodType,
    setBloodType,
    birthDate,
    setBirthDate,
    gender,
    setGender,
    age,
    displayName,
    disabled,
    countries,
    avatarUrl,
    photoError,
    saveAvatar,
  } = vm
  return (
    <>
      <Card title="Datos personales" description="Lo que se muestra públicamente depende de tu privacidad.">
        <FieldGrid>
          <Field label="Nombre" value={firstName} onChange={setFirstName} disabled={disabled} maxLength={60} />
          <Field label="Apellido" value={lastName} onChange={setLastName} disabled={disabled} maxLength={60} />
          <PhoneField label="Teléfono" value={phone} onChange={setPhone} disabled={disabled} countries={countries} />
          <SelectField
            label="País"
            value={addressCountry}
            onChange={setAddressCountry}
            disabled={disabled}
            options={[{ value: '', label: 'Selecciona un país' }, ...countries.map((country) => ({ value: country.name, label: country.name }))]}
          />
          <Field label="Provincia / Estado" value={addressProvince} onChange={setAddressProvince} disabled={disabled} maxLength={100} />
          <Field label="Ciudad" value={addressCity} onChange={setAddressCity} disabled={disabled} maxLength={100} />
          <Field label="Dirección" value={address} onChange={setAddress} disabled={disabled} maxLength={200} />
          <SelectField
            label="Tipo de sangre"
            value={bloodType}
            onChange={setBloodType}
            disabled={disabled}
            options={bloodTypes.map((type) => ({ value: type, label: type || 'Sin registrar' }))}
          />
          <DateField label="Fecha de nacimiento" value={birthDate} onChange={setBirthDate} disabled={disabled} />
          <SelectField
            label="Sexo"
            value={gender}
            onChange={setGender}
            disabled={disabled}
            options={[
              { value: '', label: 'Sin registrar' },
              { value: 'masculino', label: 'Masculino' },
              { value: 'femenino', label: 'Femenino' },
            ]}
          />
          {editing ? <LockedField label="Edad" value={age === null ? '' : `${age} años`} /> : <ReadValue label="Edad" value={age === null ? '' : `${age} años`} />}
        </FieldGrid>
        <Hint icon={Lock}>
          {editing
            ? 'La edad se calcula desde tu fecha de nacimiento, que siempre es privada. Tu sexo y tu edad se usan para calcular el puntaje de tus tests en la ficha técnica.'
            : 'Tu fecha de nacimiento siempre es privada. Decide quién ve tu teléfono y tu edad en Configuración.'}
        </Hint>
      </Card>
      <Card title="Foto de perfil" description="Se comprime en tu navegador antes de subirla. Sin foto se muestran tus iniciales.">
        <div className="flex items-center gap-4">
          <Avatar initials={initialsOf(displayName)} size={64} src={avatarUrl} />
          <ImageUploadField
            label="Foto"
            value={avatarUrl}
            kind="avatar"
            folder={imageFolders.persona(profile.userId)}
            slot="avatar"
            onChange={(url) => void saveAvatar(url)}
          />
        </div>
        {photoError && (
          <p role="alert" className="mt-2 text-xs text-red-200">
            {photoError}
          </p>
        )}
      </Card>
    </>
  )
}
