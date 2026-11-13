'use client'

import { CalendarHeader } from './athlete-calendar/sections/calendar-header'
import { CalendarFilters } from './athlete-calendar/sections/calendar-filters'
import { CalendarMainPanel } from './athlete-calendar/sections/calendar-main-panel'
import { SelectedActivityPanel } from './athlete-calendar/sections/selected-activity-panel'
import { ParkedDraftNotice } from './athlete-calendar/sections/parked-draft-notice'
import { PersonalTypesPanel } from './athlete-calendar/sections/personal-types-panel'
import { AsideSummaryCard } from './athlete-calendar/sections/aside-summary-card'
import { AsideUpcomingCard } from './athlete-calendar/sections/aside-upcoming-card'
import { AsideClashesCard } from './athlete-calendar/sections/aside-clashes-card'
import { AsideMgmtCard } from './athlete-calendar/sections/aside-mgmt-card'
import { EditorPanel } from './athlete-calendar/sections/editor-panel'
import type { AthleteVm } from './athlete-calendar/vm'

export function AthleteCalendarView({ vm }: { vm: AthleteVm }) {
  return (
    <main className="ax-v2 min-h-screen bg-transparent text-[var(--ax-text)] lg:ml-64">
      <div className="mx-auto max-w-[1184px] space-y-5 px-4 pb-16 pt-5 sm:space-y-6 sm:px-8 sm:pt-8 lg:px-10">
        <CalendarHeader vm={vm} />
        <CalendarFilters vm={vm} />

        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_300px]">
          <div className="flex min-w-0 flex-col gap-6">
            <CalendarMainPanel vm={vm} />
            <SelectedActivityPanel vm={vm} />

            <ParkedDraftNotice vm={vm} />

            <EditorPanel vm={vm} />

            <PersonalTypesPanel vm={vm} />
          </div>

          <aside className="flex flex-col gap-4">
            <AsideSummaryCard vm={vm} />

            <AsideUpcomingCard vm={vm} />
            <AsideClashesCard vm={vm} />
            <AsideMgmtCard vm={vm} />
          </aside>
        </div>
      </div>
    </main>
  )
}
