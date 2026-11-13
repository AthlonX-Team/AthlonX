import { Lock, Users } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'
import { ImageUploadField } from '../../../image-upload-field/image-upload-field/image-upload-field'
import { imageFolders } from '../../../../lib/image-upload'
import { supabase } from '../../../../lib/supabase'
import { applyTheme } from '../../../../lib/theme'
import { formatLastAccess, formatLongDate, handlePattern, normalizeHandle } from '../../../../lib/mi-perfil/utils-2'
import { phoneError } from '../../../../lib/phone'
import type { Discipline, TeamMember, TeamProfile, Theme } from '../../../../lib/mi-perfil/types'
import { Badge, Button, buttonClass } from '../../../mi-equipo/ui'
import {
  Card,
  CardRow,
  Chip,
  Field,
  FieldGrid,
  Hero,
  Hint,
  InlineConfirm,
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
import { DeleteAccountCard, SessionCard } from '../../delete-account-card'
import { PlanCard } from '../../plan-card'
import { savePreferences, themeOptions } from '../../persona-profile-view/utils'
import { useAccountMeta } from '../../use-account-meta'
import { useCountries } from '../../use-countries'
import { TeamEventPermissionsCard } from '../../../equipo/team-plan/team-event-permissions-card'
import { TeamLimitMeters } from '../../../equipo/team-plan/team-limit-meters'
import { TeamTreasurersCard } from '../../../equipo/team-plan/team-treasurers-card'
import { useTeamUsage } from '../../../equipo/team-plan/utils'
import { ageLabels, descriptionCharLimit, editableSections, genderLabels, levelLabels, memberKey, memberRoleOptions, roleLabels, teamSections } from '../utils'
import { createTeamprofileviewPart1 } from './actions/team-profile-view/part-1'
import { createTeamprofileviewPart2 } from './actions/team-profile-view/part-2'
import { useTeamprofileviewState } from './_hooks/use-team-profile-view-state'
import { useTeamprofileviewSync } from './_hooks/use-team-profile-view-sync'
import { TeamprofileviewBlock1 } from './sections/team-profile-view/block-1'
import { TeamprofileviewBlock2 } from './sections/team-profile-view/block-2'

export function TeamProfileView({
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
  const estado = useTeamprofileviewState({ team, disciplines, theme, onTheme, section, onSection, noticesEnabled, onNotices, onSaved })
  const r0 = createTeamprofileviewPart1({ ...estado })
  const r1 = createTeamprofileviewPart2({ ...estado, ...r0 })
  const todo = { ...estado, ...r0, ...r1 }
  const { editing, busy, saveError, notice, unsaved, cancelEdit, save, hero } = todo

  useTeamprofileviewSync(todo)
  return (
    <Shell
      navTitle="Perfil del equipo"
      sections={teamSections}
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
      <TeamprofileviewBlock1 vm={todo} />
      <TeamprofileviewBlock2 vm={todo} />
    </Shell>
  )
}
