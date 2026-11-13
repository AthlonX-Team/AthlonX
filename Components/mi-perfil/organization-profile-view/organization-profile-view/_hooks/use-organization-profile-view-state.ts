'use client'

import { useState } from 'react'
import type { Discipline, OrganizationProfile, Theme } from '../../../../../lib/mi-perfil/types'
import { useSaveStatus } from '../../../ui'
import type { Notice } from '../../../ui'
import { useAccountMeta } from '../../../use-account-meta'
import { useCountries } from '../../../use-countries'

// Estado y valores derivados de organization-profile-view.
export function useOrganizationprofileviewState({
  organization,
  disciplines,
  theme,
  onTheme,
  section,
  onSection,
  noticesEnabled,
  onNotices,
  onSaved,
}: {
  organization: OrganizationProfile
  disciplines: Discipline[]
  theme: Theme
  onTheme: (theme: Theme) => void
  section: string
  onSection: (id: string) => void
  noticesEnabled: boolean
  onNotices: (value: boolean) => void
  onSaved: () => void
}) {
  const meta = useAccountMeta()
  const countries = useCountries()
  const canEdit = organization.canEdit
  const [editing, setEditing] = useState(false)
  const [busy, setBusy] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [notice, setNotice] = useState<Notice | null>(null)
  const visibilityStatus = useSaveStatus()
  const preferenceStatus = useSaveStatus()
  const [name, setName] = useState(organization.name)
  const [type, setType] = useState(organization.type)
  const [handle, setHandle] = useState(organization.handle)
  const [country, setCountry] = useState(organization.country || 'Panamá')
  const [city, setCity] = useState(organization.city)
  const [description, setDescription] = useState(organization.description)
  const [contactEmail, setContactEmail] = useState(organization.contactEmail)
  const [contactPhone, setContactPhone] = useState(organization.contactPhone)
  const [websiteUrl, setWebsiteUrl] = useState(organization.websiteUrl)
  const [socialLinks, setSocialLinks] = useState<Record<string, string>>(organization.socialLinks)
  const [isPublic, setIsPublic] = useState(organization.isPublic)
  const [disciplineIds, setDisciplineIds] = useState<string[]>(organization.disciplineIds)
  const disabled = !editing
  // Cambios sin guardar: se compara con la versión que había al empezar a editar.
  const [baseline, setBaseline] = useState('')
  const currentSnapshot = JSON.stringify([name, type, handle, country, city, description, contactEmail, contactPhone, websiteUrl, disciplineIds, socialLinks])
  const unsaved = editing && currentSnapshot !== baseline
  return {
    organization,
    disciplines,
    theme,
    onTheme,
    section,
    onSection,
    noticesEnabled,
    onNotices,
    onSaved,
    meta,
    countries,
    canEdit,
    editing,
    setEditing,
    busy,
    setBusy,
    saveError,
    setSaveError,
    notice,
    setNotice,
    visibilityStatus,
    preferenceStatus,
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
    isPublic,
    setIsPublic,
    disciplineIds,
    setDisciplineIds,
    disabled,
    baseline,
    setBaseline,
    currentSnapshot,
    unsaved,
  }
}
