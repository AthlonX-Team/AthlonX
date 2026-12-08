import { supabase } from '../../../../../../lib/supabase'
import { phoneError } from '../../../../../../lib/phone'
import type { PrivacyField, Visibility } from '../../../../../../lib/mi-perfil/types'
import { editableSections } from '../../../utils'
import type { usePersonaprofileviewState } from '../../_hooks/use-persona-profile-view-state'

export function createPersonaprofileviewPart1(ctx: ReturnType<typeof usePersonaprofileviewState>) {
  const {
    profile,
    section,
    onSection,
    onProfileSaved,
    setAvatarUrl,
    setPhotoError,
    setEditing,
    setBusy,
    setSaveError,
    setNotice,
    privacyStatus,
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
    setShareInjuries,
    privacy,
    setPrivacy,
    tournaments,
    setTournaments,
    roles,
    setRoles,
    setBaseline,
    currentSnapshot,
  } = ctx

  async function saveAvatar(url: string | null) {
    if (!supabase) return
    const { error } = await supabase.from('profiles').update({ avatar_url: url }).eq('id', profile.userId)
    if (error) return setPhotoError(error.message)
    setPhotoError('')
    setAvatarUrl(url)
    window.dispatchEvent(new CustomEvent('athlonx-profile-updated', { detail: { avatar_url: url } }))
    onProfileSaved()
  }
  function startEdit() {
    if (!editableSections.includes(section)) onSection('identidad')
    setNotice(null)
    setSaveError('')
    setBaseline(currentSnapshot)
    setEditing(true)
  }
  function cancelEdit() {
    setFirstName(profile.firstName)
    setLastName(profile.lastName)
    setPhone(profile.phone)
    setAddress(profile.address)
    setAddressCity(profile.addressCity)
    setAddressProvince(profile.addressProvince)
    setAddressCountry(profile.addressCountry)
    setBloodType(profile.bloodType)
    setBirthDate(profile.birthDate ?? '')
    setGender(profile.gender ?? '')
    setTournaments(profile.tournaments)
    setRoles(profile.roles)
    setSaveError('')
    setEditing(false)
  }
  // Guarda los datos personales y la visibilidad de torneos. Devuelve un mensaje de error o vacío si todo salió bien.
  async function saveAll(): Promise<string> {
    if (!supabase) return 'Supabase no está configurado.'
    if (!firstName.trim() || !lastName.trim()) return 'Nombre y apellido son obligatorios.'
    if (phoneError(phone)) return phoneError(phone)
    if (address.trim().length > 200) return 'La dirección no puede tener más de 200 caracteres.'
    if (addressCity.trim().length > 100 || addressProvince.trim().length > 100) return 'Ciudad y provincia no pueden tener más de 100 caracteres.'
    const today = new Date().toLocaleDateString('en-CA')
    if (birthDate && (birthDate > today || birthDate < '1900-01-01')) return 'La fecha de nacimiento no es válida.'
    const { error: profileError } = await supabase
      .from('profiles')
      .update({
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        full_name: `${firstName.trim()} ${lastName.trim()}`,
        phone: phone.trim() || null,
        address: address.trim() || null,
        address_city: addressCity.trim() || null,
        address_province: addressProvince.trim() || null,
        address_country: addressCountry || null,
        blood_type: bloodType || null,
        birth_date: birthDate || null,
        gender: gender || null,
      })
      .eq('id', profile.userId)
    if (profileError) return profileError.message
    if (tournaments.length) {
      const { error: tournamentError } = await supabase.from('profile_tournament_visibility').upsert(
        tournaments.map((item) => ({ user_id: profile.userId, tournament_id: item.id, is_visible: item.visible, updated_at: new Date().toISOString() })),
        { onConflict: 'user_id,tournament_id' }
      )
      if (tournamentError) return tournamentError.message
    }
    const rolesChanged = JSON.stringify([...roles].sort()) !== JSON.stringify([...profile.roles].sort())
    if (rolesChanged) {
      if (!roles.length) return 'Debes conservar al menos un rol personal.'
      const { error: roleError } = await supabase.rpc('set_my_personal_roles', { p_roles: roles })
      if (roleError) return roleError.message
      window.dispatchEvent(new Event('athlonx-roles-updated'))
    }
    window.dispatchEvent(new CustomEvent('athlonx-profile-updated', { detail: { full_name: `${firstName.trim()} ${lastName.trim()}` } }))
    return ''
  }
  // Guardado desde la barra de cambios o desde el aviso de salida.
  async function save(): Promise<string> {
    setBusy(true)
    setSaveError('')
    const failure = await saveAll()
    setBusy(false)
    if (failure) {
      setSaveError(failure)
      return failure
    }
    setEditing(false)
    setNotice({ type: 'ok', text: 'Información actualizada.' })
    onProfileSaved()
    return ''
  }
  // Privacidad: cada cambio se guarda al momento y vuelve al valor anterior si falla.
  async function changePrivacy(field: PrivacyField, value: Visibility) {
    const previous = privacy[field]
    setPrivacy((current) => ({ ...current, [field]: value }))
    const failure = await privacyStatus.run(async () => {
      if (!supabase) return 'Supabase no está configurado.'
      const { error } = await supabase
        .from('profile_privacy_settings')
        .upsert({ user_id: profile.userId, field_key: field, visibility: value, updated_at: new Date().toISOString() }, { onConflict: 'user_id,field_key' })
      return error?.message ?? ''
    })
    if (failure) setPrivacy((current) => ({ ...current, [field]: previous }))
  }
  async function changeShareInjuries(value: boolean) {
    setShareInjuries(value)
    const failure = await privacyStatus.run(async () => {
      if (!supabase) return 'Supabase no está configurado.'
      const { data } = await supabase.auth.getUser()
      if (!data.user) return 'Inicia sesión para guardar tu privacidad.'
      const { error } = await supabase.from('athlete_health_settings').upsert({ user_id: data.user.id, share_injuries: value, updated_at: new Date().toISOString() }, { onConflict: 'user_id' })
      return error?.message ?? ''
    })
    if (failure) setShareInjuries(!value)
  }

  return {
    saveAvatar,
    startEdit,
    cancelEdit,
    saveAll,
    save,
    changePrivacy,
    changeShareInjuries,
  }
}
