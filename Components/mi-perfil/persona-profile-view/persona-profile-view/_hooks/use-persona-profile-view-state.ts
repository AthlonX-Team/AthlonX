'use client'

import { useState } from 'react'
import type { PersonaProfile, PrivacyField, Theme, Visibility } from '../../../../../lib/mi-perfil/types'
import { useSaveStatus } from '../../../ui'
import type { Notice } from '../../../ui'
import { useAccountMeta } from '../../../use-account-meta'
import { useCountries } from '../../../use-countries'
import { ageFrom } from '../../utils'

// Estado y valores derivados de persona-profile-view.
export function usePersonaprofileviewState({
  profile,
  theme,
  onTheme,
  section,
  onSection,
  noticesEnabled,
  onNotices,
  onProfileSaved,
}: {
  profile: PersonaProfile
  theme: Theme
  onTheme: (theme: Theme) => void
  section: string
  onSection: (id: string) => void
  noticesEnabled: boolean
  onNotices: (value: boolean) => void
  onProfileSaved: () => void
}) {
  const [avatarUrl, setAvatarUrl] = useState<string | null>(profile.avatarUrl)
  const [photoError, setPhotoError] = useState('')
  const meta = useAccountMeta()
  const countries = useCountries()
  const [editing, setEditing] = useState(false)
  const [busy, setBusy] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [notice, setNotice] = useState<Notice | null>(null)
  const privacyStatus = useSaveStatus()
  const preferenceStatus = useSaveStatus()
  const [firstName, setFirstName] = useState(profile.firstName)
  const [lastName, setLastName] = useState(profile.lastName)
  const [phone, setPhone] = useState(profile.phone)
  const [address, setAddress] = useState(profile.address)
  const [addressCity, setAddressCity] = useState(profile.addressCity)
  const [addressProvince, setAddressProvince] = useState(profile.addressProvince)
  const [addressCountry, setAddressCountry] = useState(profile.addressCountry)
  const [bloodType, setBloodType] = useState(profile.bloodType)
  const [birthDate, setBirthDate] = useState(profile.birthDate ?? '')
  const [gender, setGender] = useState(profile.gender ?? '')
  const [allowInvitations, setAllowInvitations] = useState(profile.allowInvitations)
  const [shareInjuries, setShareInjuries] = useState(false)
  const [privacy, setPrivacy] = useState<Record<PrivacyField, Visibility>>(profile.privacy)
  const [tournaments, setTournaments] = useState(profile.tournaments)
  const [roles, setRoles] = useState<string[]>(profile.roles)
  const age = ageFrom(birthDate || null)
  const displayName = `${firstName} ${lastName}`.trim() || profile.fullName || 'Persona pendiente'
  const disabled = !editing
  // Cambios sin guardar: se compara con la versión que había al empezar a editar.
  const [baseline, setBaseline] = useState('')
  const currentSnapshot = JSON.stringify([firstName, lastName, phone, address, addressCity, addressProvince, addressCountry, bloodType, birthDate, gender, tournaments, [...roles].sort()])
  const unsaved = editing && currentSnapshot !== baseline
  return {
    profile,
    theme,
    onTheme,
    section,
    onSection,
    noticesEnabled,
    onNotices,
    onProfileSaved,
    avatarUrl,
    setAvatarUrl,
    photoError,
    setPhotoError,
    meta,
    countries,
    editing,
    setEditing,
    busy,
    setBusy,
    saveError,
    setSaveError,
    notice,
    setNotice,
    privacyStatus,
    preferenceStatus,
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
    allowInvitations,
    setAllowInvitations,
    shareInjuries,
    setShareInjuries,
    privacy,
    setPrivacy,
    tournaments,
    setTournaments,
    roles,
    setRoles,
    age,
    displayName,
    disabled,
    baseline,
    setBaseline,
    currentSnapshot,
    unsaved,
  }
}
