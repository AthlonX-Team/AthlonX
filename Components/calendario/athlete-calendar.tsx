'use client'

import { ChevronDown, ChevronUp, Info, Pencil, X } from 'lucide-react';
import { useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { EventComments } from './event-comments';
import { useLiveRefresh } from '../../lib/live-refresh';
import { ReminderEditor } from './reminder-editor';
import { formatDayLabel, formatTime, startOfDay } from '../../lib/athlete-calendar';
import Link from 'next/link';
import { LockedFeature } from '../organizacion/plan-ui/locked-feature';
import { upgradeHref } from '../organizacion/plan-ui/utils';
import { Button, ButtonLink, Card, CardHeader, FieldLabel, Notice, PageHeader, Segment, inputClass } from '../mi-equipo/ui';
import { PersonalTypesSheet } from './personal-types-sheet/personal-types-sheet/personal-types-sheet';
import { TeamAttendance } from './athlete-calendar/team-attendance';
import { AudienceOptions } from './athlete-calendar/types';
import { audienceLabels, colorOf, kindColor, monthLabel, panelClass, responses, teamChipColor, teamEventTypes, toEditor, views } from './athlete-calendar/utils';
import { createAthleteAccountActions } from './athlete-calendar/actions/account-actions';
import { createAthleteFeedActions } from './athlete-calendar/actions/feed-actions';
import { createAthleteUpcomingActions } from './athlete-calendar/actions/upcoming-actions';
import { createAthleteRespondActions } from './athlete-calendar/actions/respond-actions';
import { createAthleteSaveEditor } from './athlete-calendar/actions/save-editor';
import { createAthleteDraftActions } from './athlete-calendar/actions/draft-actions';
import { createAthleteOpenNew } from './athlete-calendar/actions/open-new';
import { createAthleteRender } from './athlete-calendar/actions/render-helpers';
import { createAthleteNow } from './athlete-calendar/actions/now-derived';
import { useAthleteCalendarState } from './athlete-calendar/use-athlete-calendar-state';
import { useAthleteCalendarSync } from './athlete-calendar/use-athlete-calendar-sync';
import { EditorFooter } from './athlete-calendar/sections/editor-footer';
import { EditorMgmtFields } from './athlete-calendar/sections/editor-mgmt-fields';
import { EditorDetailsFields } from './athlete-calendar/sections/editor-details-fields';
import { EditorPersonalFields } from './athlete-calendar/sections/editor-personal-fields';
import { EditorScopeFields } from './athlete-calendar/sections/editor-scope-fields';
import { CalendarHeader } from './athlete-calendar/sections/calendar-header';
import { CalendarFilters } from './athlete-calendar/sections/calendar-filters';
import { CalendarMainPanel } from './athlete-calendar/sections/calendar-main-panel';
import { SelectedActivityPanel } from './athlete-calendar/sections/selected-activity-panel';
import { ParkedDraftNotice } from './athlete-calendar/sections/parked-draft-notice';
import { PersonalTypesPanel } from './athlete-calendar/sections/personal-types-panel';
import { AsideSummaryCard } from './athlete-calendar/sections/aside-summary-card';
import { AsideUpcomingCard } from './athlete-calendar/sections/aside-upcoming-card';
import { AsideClashesCard } from './athlete-calendar/sections/aside-clashes-card';
import { AsideMgmtCard } from './athlete-calendar/sections/aside-mgmt-card';
import { EditorPanel } from './athlete-calendar/sections/editor-panel';















export default function AthleteCalendar({ organization = null, team = null }: { organization?: { id: string; name: string } | null; team?: { id: string; name: string } | null } = {}) {
  const estado = useAthleteCalendarState({ organization, team })
  const { isOrg, isTeam, isMgmt, mgmtId, userId, setUserId, reminderDefaults, setReminderDefaults, plan, setPlan, orgUsage, setOrgUsage, orgTeams, setOrgTeams, divisions, setDivisions, googleConnected, setGoogleConnected, usage, setUsage, view, setView, filter, setFilter, anchor, setAnchor, items, setItems, audienceOptions, setAudienceOptions, personQuery, setPersonQuery, pendingPersonId, setPendingPersonId, selected, setSelected, editor, setEditor, parkedDraft, setParkedDraft, editorMinimized, setEditorMinimized, types, setTypes, typesOpen, setTypesOpen, defaultPersonalId, editorOpen, saving, setSaving, message, setMessage, upcoming, setUpcoming, managedTeams, setManagedTeams, unlimited, limit, orgEventLimit, orgEventsUsed, orgFlag, orgReminderLimit, personalRepeatLimit, personalRepeatAllowed, canRepeat, plantillasSesion, plantillaElegida, refrescoEncuesta, setPlantillasSesion, setPlantillaElegida, setRefrescoEncuesta, validFilters, visible, byDay, defaultTypeId, typeIdOf, keyOf } = estado


  // Opciones de destinatario (divisiones, cuerpo técnico y jugadores con cuenta) del equipo que se gestiona.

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
  const { clashes, daysLeft, exportOrg, loadAccount, loadFeed, loadTypes, loadUpcoming, moveAnchor, navLabel, nextActivities, nextMatch, openDraft, openNew, removeActivity, renderBody, respond, resumeParkedDraft, saveEditor } = todo




  // Próximos 60 días para el panel derecho (próximo partido y próximas actividades).



  // Tipo de cada evento: el propio (actividades personales) o el predefinido de su categoría.
  // Si el filtro seleccionado ya no existe (se borró un tipo o se cambió de cuenta), vuelve a Todos.






  // Panel derecho del diseño: próximo partido y próximas actividades.


  return (
    <main className="ax-v2 min-h-screen bg-transparent text-[var(--ax-text)] lg:ml-64">
      <div className="mx-auto max-w-[1184px] space-y-5 px-4 pb-16 pt-5 sm:space-y-6 sm:px-8 sm:pt-8 lg:px-10">
        <CalendarHeader vm={todo} />
        <CalendarFilters vm={todo} />

        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_300px]">
          <div className="flex min-w-0 flex-col gap-6">
        <CalendarMainPanel vm={todo} />
        <SelectedActivityPanel vm={todo} />

        <ParkedDraftNotice vm={todo} />

      <EditorPanel vm={todo} />

        <PersonalTypesPanel vm={todo} />


          </div>

          <aside className="flex flex-col gap-4">
        <AsideSummaryCard vm={todo} />

        <AsideUpcomingCard vm={todo} />
        <AsideClashesCard vm={todo} />
        <AsideMgmtCard vm={todo} />
          </aside>
        </div>
      </div>
    </main>
  )
}
