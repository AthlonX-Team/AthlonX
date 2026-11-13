'use client'

import { useState } from 'react'
import type { Discipline, TeamMember, TeamProfile, Theme } from '../../../../../lib/mi-perfil/types'
import { initialsOf, useSaveStatus } from '../../../ui'
import type { Notice } from '../../../ui'
import { useAccountMeta } from '../../../use-account-meta'
import { useCountries } from '../../../use-countries'
import { useTeamUsage } from '../../../../equipo/team-plan/utils'

// Estado y valores derivados de team-profile-view.
export function useTeamprofileviewState({
  team,
  disciplines,
  theme,
  onTheme,
  section,
  onSection,
  noticesEnabled,
  onNotices,
  onSaved,
}: {
  team: TeamProfile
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
  const { usage } = useTeamUsage(team.id)
  const countries = useCountries()
  const canEdit = team.myRole === 'owner' || team.myRole === 'directivo'
  const [editing, setEditing] = useState(false)
  const [busy, setBusy] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [notice, setNotice] = useState<Notice | null>(null)
  const visibilityStatus = useSaveStatus()
  const preferenceStatus = useSaveStatus()
  const [name, setName] = useState(team.name)
  const [handle, setHandle] = useState(team.handle)
  const [description, setDescription] = useState(team.description)
  const [city, setCity] = useState(team.city)
  const [country, setCountry] = useState(team.country || 'Panamá')
  const [disciplineId, setDisciplineId] = useState(team.disciplineId)
  const [contactEmail, setContactEmail] = useState(team.contactEmail)
  const [contactPhone, setContactPhone] = useState(team.contactPhone)
  const [websiteUrl, setWebsiteUrl] = useState(team.websiteUrl)
  const [isPublic, setIsPublic] = useState(team.isPublic)
  const [logoUrl, setLogoUrl] = useState(team.logoUrl)
  // Gestión de directivos (solo propietario y directivos), con confirmación en la misma fila.
  const [roleEdit, setRoleEdit] = useState<{ key: string; role: string } | null>(null)
  const [pending, setPending] = useState<{ kind: 'role' | 'expel'; member: TeamMember; newRole?: string } | null>(null)
  const [memberBusy, setMemberBusy] = useState(false)
  const [memberError, setMemberError] = useState('')
  const initials = initialsOf(name) || 'AX'
  const directors = team.members.filter((member) => member.role === 'owner' || member.role === 'directivo')
  const disciplineName = disciplines.find((item) => item.id === disciplineId)?.name ?? team.disciplineName
  const disabled = !editing
  // Cambios sin guardar: se compara con la versión que había al empezar a editar.
  const [baseline, setBaseline] = useState('')
  const currentSnapshot = JSON.stringify([name, handle, description, city, country, disciplineId, contactEmail, contactPhone, websiteUrl, logoUrl])
  const unsaved = editing && currentSnapshot !== baseline
  return {
    team,
    disciplines,
    theme,
    onTheme,
    section,
    onSection,
    noticesEnabled,
    onNotices,
    onSaved,
    meta,
    usage,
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
    isPublic,
    setIsPublic,
    logoUrl,
    setLogoUrl,
    roleEdit,
    setRoleEdit,
    pending,
    setPending,
    memberBusy,
    setMemberBusy,
    memberError,
    setMemberError,
    initials,
    directors,
    disciplineName,
    disabled,
    baseline,
    setBaseline,
    currentSnapshot,
    unsaved,
  }
}
