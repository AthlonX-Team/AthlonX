import { ImageUploadField } from '../../../image-upload-field/image-upload-field/image-upload-field'
import { imageFolders } from '../../../../lib/image-upload'
import { CalendarDays, ExternalLink, Lock, Trophy } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'
import { supabase } from '../../../../lib/supabase'
import { applyTheme } from '../../../../lib/theme'
import { formatLastAccess, formatLongDate, handlePattern, normalizeHandle } from '../../../../lib/mi-perfil/utils-2'
import { phoneError } from '../../../../lib/phone'
import type { Discipline, OrganizationProfile, Theme } from '../../../../lib/mi-perfil/types'
import { buttonClass, cx } from '../../../mi-equipo/ui'
import {
  Card,
  CardRow,
  Chip,
  Field,
  FieldGrid,
  Hero,
  Hint,
  ListRow,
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
import { SessionCard } from '../../delete-account-card'
import { PlanCard } from '../../plan-card'
import { OrgPlanLimits } from '../../org-plan-limits'
import { savePreferences, themeOptions } from '../../persona-profile-view/utils'
import { useAccountMeta } from '../../use-account-meta'
import { useCountries } from '../../use-countries'
import { OrganizationValues } from './actions/organization-profile-view/part-1'
import { cleanSocialLinks, descriptionCharLimit, editableSections, organizationSections, organizationTypes, roleLabel, socialNetworks, typeLabel } from '../utils'
import { createOrganizationprofileviewPart1 } from './actions/organization-profile-view/part-1'
import { createOrganizationprofileviewPart2 } from './actions/organization-profile-view/part-2'
import { useOrganizationprofileviewState } from './_hooks/use-organization-profile-view-state'
import { useOrganizationprofileviewSync } from './_hooks/use-organization-profile-view-sync'
import { OrganizationprofileviewBlock1 } from './sections/organization-profile-view/block-1'

export function OrganizationProfileView({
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
  const estado = useOrganizationprofileviewState({ organization, disciplines, theme, onTheme, section, onSection, noticesEnabled, onNotices, onSaved })
  const r0 = createOrganizationprofileviewPart1({ ...estado })
  const r1 = createOrganizationprofileviewPart2({ ...estado, ...r0 })
  const todo = { ...estado, ...r0, ...r1 }
  const { editing, busy, saveError, notice, unsaved, cancelEdit, save, hero } = todo

  useOrganizationprofileviewSync(todo)
  return (
    <Shell
      navTitle="Mi organización"
      sections={organizationSections}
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
      <OrganizationprofileviewBlock1 vm={todo} />
    </Shell>
  )
}
