import { CalendarDays, ChevronLeft, ChevronRight, Clock3, Plus, Users, X } from 'lucide-react'
import { FormEvent, useEffect, useMemo, useState } from 'react'
import { loadAccountContexts } from '../../../../lib/account-contexts/utils'
import { loadManagedTeams, ManagedTeam } from '../../../../lib/team-access'
import { supabase } from '../../../../lib/supabase'
import { StyledSelect } from '../../../styled-select'
import { CalendarLegend } from '../calendar-legend'
import { EventComposer } from '../event-composer'
import { EventDetails } from '../event-details/event-details'
import { CalendarEvent, CalendarScope, Discipline, EventSourceType, EventType, EventUpdateInput, OrganizationSource } from '../types'
import {
  dateEnd,
  dateStart,
  eventIndicator,
  eventOption,
  eventOptions,
  eventOverlapsDay,
  formatEventDate,
  formatEventTime,
  formatTimeRange,
  isSameDay,
  organizationCalendarEventSelect,
  startOfDay,
  teamCalendarEventSelect,
  weekDays,
} from '../utils'
import { createLegacyteamcalendarpagePart1 } from './actions/legacy-team-calendar-page/part-1'
import { createLegacyteamcalendarpagePart2 } from './actions/legacy-team-calendar-page/part-2'
import { createLegacyteamcalendarpagePart3 } from './actions/legacy-team-calendar-page/part-3'
import { createLegacyteamcalendarpagePart4 } from './actions/legacy-team-calendar-page/part-4'
import { useLegacyteamcalendarpageState } from './_hooks/use-legacy-team-calendar-page-state'
import { useLegacyteamcalendarpageSync } from './_hooks/use-legacy-team-calendar-page-sync'
import { LegacyteamcalendarpageBlock2 } from './sections/legacy-team-calendar-page/block-2'
import { LegacyteamcalendarpageBlock4 } from './sections/legacy-team-calendar-page/block-4'
import { LegacyteamcalendarpageBlock5 } from './sections/legacy-team-calendar-page/block-5'
import { LegacyteamcalendarpageBlock3 } from './sections/legacy-team-calendar-page/block-3'
import { LegacyteamcalendarpageBlock6 } from './sections/legacy-team-calendar-page/block-6'
import { LegacyteamcalendarpageBlock1 } from './sections/legacy-team-calendar-page/block-1'

export function LegacyTeamCalendarPage() {
  const estado = useLegacyteamcalendarpageState()
  const r0 = createLegacyteamcalendarpagePart1({ ...estado })
  const r1 = createLegacyteamcalendarpagePart2({ ...estado, ...r0 })
  const r2 = createLegacyteamcalendarpagePart3({ ...estado, ...r0, ...r1 })
  const r3 = createLegacyteamcalendarpagePart4({ ...estado, ...r0, ...r1, ...r2 })
  const todo = { ...estado, ...r0, ...r1, ...r2, ...r3 }

  useLegacyteamcalendarpageSync(todo)
  return (
    <main className="min-h-screen bg-transparent text-white lg:ml-64">
      <LegacyteamcalendarpageBlock1 vm={todo} />
    </main>
  )
}
