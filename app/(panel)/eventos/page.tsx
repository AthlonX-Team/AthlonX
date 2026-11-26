'use client'

import { CalendarPlus, ChevronDown, Trophy, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { EventCard } from '../../../Components/eventos/event-cards'
import { DraftRow } from '../../../Components/eventos/draft-row'
import { Button, Card, CardHeader, EmptyState, Notice, PageHeader, SearchField, Segment, Select } from '../../../Components/mi-equipo/ui'
import { OrganizationEventsPanel } from '../../../Components/organization-events-panel/organization-events-panel/organization-events-panel'
import { TeamTournamentsCard } from '../../../Components/equipo/team-plan/team-tournaments-card'
import { loadAccountContexts } from '../../../lib/account-contexts/utils'
import { AccountContext } from '../../../lib/account-contexts/types'
import { supabase } from '../../../lib/supabase'
import { loadOrganizationScope } from '../../../lib/organization-hierarchy'
import { Discipline, Modality, Tournament } from './_hooks/use-page-state'
import { PAGE_SIZE, statusSegments } from './_hooks/use-page-state'
import { createPagePart1 } from './actions/page/part-1'
import { usePageState } from './_hooks/use-page-state'
import { usePageSync } from './_hooks/use-page-sync'
import { PageBlock1 } from './sections/page/block-1'
import { OrganizationOnly } from '../../../Components/organization-only'

export default function EventsPage() {
  const estado = usePageState()
  const r0 = createPagePart1({ ...estado })
  const todo = { ...estado, ...r0 }

  usePageSync(todo)
  return (
    <main className="ax-v2 min-h-screen bg-transparent text-[var(--ax-text)] lg:ml-64">
      <OrganizationOnly>
        <PageBlock1 vm={todo} />
      </OrganizationOnly>
    </main>
  )
}
