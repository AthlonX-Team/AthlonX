import { Globe2, Lock, Users } from 'lucide-react'
import { useEffect, useState } from 'react'
import { supabase } from '../../../../lib/supabase'
import { ImageUploadField } from '../../../image-upload-field/image-upload-field/image-upload-field'
import { imageFolders } from '../../../../lib/image-upload'
import { applyTheme } from '../../../../lib/theme'
import { formatLastAccess, formatLongDate } from '../../../../lib/mi-perfil/utils-2'
import { phoneError } from '../../../../lib/phone'
import type { PersonaProfile, PrivacyField, Theme, Visibility } from '../../../../lib/mi-perfil/types'
import { Badge } from '../../../mi-equipo/ui'
import {
  Avatar,
  Card,
  CardRow,
  Chip,
  DateField,
  Field,
  FieldGrid,
  FixedChip,
  Hero,
  Hint,
  ListRow,
  LockedField,
  Pending,
  PhoneField,
  ReadValue,
  RowList,
  SaveStatus,
  SelectField,
  SettingRow,
  Segmented,
  Shell,
  Switch,
  initialsOf,
  useSaveStatus,
} from '../../ui'
import type { Notice } from '../../ui'
import { SecurityCards } from '../../password-card'
import { ConnectionsSection } from '../../connections-section/connections-section/connections-section'
import { DeleteAccountCard, SessionCard } from '../../delete-account-card'
import { PlanCard } from '../../plan-card'
import { useAccountMeta } from '../../use-account-meta'
import { useCountries } from '../../use-countries'
import { ageFrom, bloodTypes, editableSections, personaSections, roleLabels, savePreferences, themeOptions, visibilityOptions } from '../utils'
import { createPersonaprofileviewPart1 } from './actions/persona-profile-view/part-1'
import { createPersonaprofileviewPart2 } from './actions/persona-profile-view/part-2'
import { usePersonaprofileviewState } from './_hooks/use-persona-profile-view-state'
import { usePersonaprofileviewSync } from './_hooks/use-persona-profile-view-sync'
import { PersonaprofileviewBlock1 } from './sections/persona-profile-view/block-1'

export function PersonaProfileView({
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
  const estado = usePersonaprofileviewState({ profile, theme, onTheme, section, onSection, noticesEnabled, onNotices, onProfileSaved })
  const r0 = createPersonaprofileviewPart1({ ...estado })
  const r1 = createPersonaprofileviewPart2({ ...estado, ...r0 })
  const todo = { ...estado, ...r0, ...r1 }
  const { editing, busy, saveError, notice, unsaved, cancelEdit, save, hero } = todo

  usePersonaprofileviewSync(todo)
  return (
    <Shell
      navTitle="Mi perfil"
      sections={personaSections}
      activeSection={section}
      onSection={onSection}
      hero={hero}
      notice={notice}
      editing={editing}
      unsaved={unsaved}
      saving={busy}
      saveError={saveError}
      onSave={save}
      onDiscard={cancelEdit}
    >
      <PersonaprofileviewBlock1 vm={todo} />
    </Shell>
  )
}
