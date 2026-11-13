'use client'

import { ChevronDown, ChevronUp, Info, Pencil, X } from 'lucide-react'
import { useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import { EventComments } from './event-comments'
import { useLiveRefresh } from '../../lib/live-refresh'
import { ReminderEditor } from './reminder-editor'
import { formatDayLabel, formatTime, startOfDay } from '../../lib/athlete-calendar'
import Link from 'next/link'
import { LockedFeature } from '../organizacion/plan-ui/locked-feature'
import { upgradeHref } from '../organizacion/plan-ui/utils'
import { Button, ButtonLink, Card, CardHeader, FieldLabel, Notice, PageHeader, Segment, inputClass } from '../mi-equipo/ui'
import { PersonalTypesSheet } from './personal-types-sheet/personal-types-sheet/personal-types-sheet'
import { TeamAttendance } from './athlete-calendar/team-attendance'
import { AudienceOptions } from './athlete-calendar/types'
import { audienceLabels, colorOf, kindColor, monthLabel, panelClass, responses, teamChipColor, teamEventTypes, toEditor, views } from './athlete-calendar/utils'
import { createAthleteAccountActions } from './athlete-calendar/actions/account-actions'
import { createAthleteFeedActions } from './athlete-calendar/actions/feed-actions'
import { createAthleteUpcomingActions } from './athlete-calendar/actions/upcoming-actions'
import { createAthleteRespondActions } from './athlete-calendar/actions/respond-actions'
import { createAthleteSaveEditor } from './athlete-calendar/actions/save-editor'
import { createAthleteDraftActions } from './athlete-calendar/actions/draft-actions'
import { createAthleteOpenNew } from './athlete-calendar/actions/open-new'
import { createAthleteRender } from './athlete-calendar/actions/render-helpers'
import { createAthleteNow } from './athlete-calendar/actions/now-derived'
import { useAthleteCalendarState } from './athlete-calendar/use-athlete-calendar-state'
import { useAthleteCalendarSync } from './athlete-calendar/use-athlete-calendar-sync'
import { AthleteCalendarView } from './athlete-calendar-view'
import { EditorFooter } from './athlete-calendar/sections/editor-footer'
import { EditorMgmtFields } from './athlete-calendar/sections/editor-mgmt-fields'
import { EditorDetailsFields } from './athlete-calendar/sections/editor-details-fields'
import { EditorPersonalFields } from './athlete-calendar/sections/editor-personal-fields'
import { EditorScopeFields } from './athlete-calendar/sections/editor-scope-fields'

export default function AthleteCalendar({ organization = null, team = null }: { organization?: { id: string; name: string } | null; team?: { id: string; name: string } | null } = {}) {
  const estado = useAthleteCalendarState({ organization, team })
  const {
    isOrg,
    isTeam,
    isMgmt,
    mgmtId,
    userId,
    setUserId,
    reminderDefaults,
    setReminderDefaults,
    plan,
    setPlan,
    orgUsage,
    setOrgUsage,
    orgTeams,
    setOrgTeams,
    divisions,
    setDivisions,
    googleConnected,
    setGoogleConnected,
    usage,
    setUsage,
    view,
    setView,
    filter,
    setFilter,
    anchor,
    setAnchor,
    items,
    setItems,
    audienceOptions,
    setAudienceOptions,
    personQuery,
    setPersonQuery,
    pendingPersonId,
    setPendingPersonId,
    selected,
    setSelected,
    editor,
    setEditor,
    parkedDraft,
    setParkedDraft,
    editorMinimized,
    setEditorMinimized,
    types,
    setTypes,
    typesOpen,
    setTypesOpen,
    defaultPersonalId,
    editorOpen,
    saving,
    setSaving,
    message,
    setMessage,
    upcoming,
    setUpcoming,
    managedTeams,
    setManagedTeams,
    unlimited,
    limit,
    orgEventLimit,
    orgEventsUsed,
    orgFlag,
    orgReminderLimit,
    personalRepeatLimit,
    personalRepeatAllowed,
    canRepeat,
    plantillasSesion,
    plantillaElegida,
    refrescoEncuesta,
    setPlantillasSesion,
    setPlantillaElegida,
    setRefrescoEncuesta,
    validFilters,
    visible,
    byDay,
    defaultTypeId,
    typeIdOf,
    keyOf,
  } = estado

  // Tipos de evento de la persona. Si no tiene, se crean los 5 predefinidos.
  const r0 = createAthleteAccountActions({ ...estado })
  const r1 = createAthleteFeedActions({ ...estado, ...r0 })
  const r2 = createAthleteUpcomingActions({ ...estado, ...r0, ...r1 })
  const r3 = createAthleteRespondActions({ ...estado, ...r0, ...r1, ...r2 })
  const r4 = createAthleteSaveEditor({ ...estado, ...r0, ...r1, ...r2, ...r3 })
  const r5 = createAthleteDraftActions({ ...estado, ...r0, ...r1, ...r2, ...r3, ...r4 })
  const r6 = createAthleteOpenNew({ ...estado, ...r0, ...r1, ...r2, ...r3, ...r4, ...r5 })
  const r7 = createAthleteRender({ ...estado, ...r0, ...r1, ...r2, ...r3, ...r4, ...r5, ...r6 })
  const r8 = createAthleteNow({ ...estado, ...r0, ...r1, ...r2, ...r3, ...r4, ...r5, ...r6, ...r7 })
  const todo = { ...estado, ...r0, ...r1, ...r2, ...r3, ...r4, ...r5, ...r6, ...r7, ...r8 }
  useAthleteCalendarSync(todo)
  const {
    clashes,
    daysLeft,
    exportOrg,
    loadAccount,
    loadFeed,
    loadTypes,
    loadUpcoming,
    moveAnchor,
    navLabel,
    nextActivities,
    nextMatch,
    openDraft,
    openNew,
    removeActivity,
    renderBody,
    respond,
    resumeParkedDraft,
    saveEditor,
  } = todo

  return <AthleteCalendarView vm={todo} />
}
