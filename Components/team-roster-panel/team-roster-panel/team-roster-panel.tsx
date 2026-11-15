'use client'

import { Users } from 'lucide-react'
import { useEffect, useState } from 'react'
import { supabase } from '../../../lib/supabase'
import { AddMemberForm } from '../add-member-form'
import { PersonCard } from '../person-card'
import { MemberRole, RosterMember } from '../types'
import { editableRoles, groupRosterByPerson, memberKey } from '../utils'
import { createTeamrosterpanelPart1 } from './team-roster-panel-modules/actions/part-1'
import { useTeamrosterpanelState } from './team-roster-panel-modules/hooks/use-team-roster-panel-state'
import { useTeamrosterpanelSync } from './team-roster-panel-modules/hooks/use-team-roster-panel-sync'
import { TeamrosterpanelBlock1 } from './team-roster-panel-modules/sections/block-1'

export function TeamRosterPanel({ teamId }: { teamId?: string }) {
  const estado = useTeamrosterpanelState({ teamId })
  const r0 = createTeamrosterpanelPart1({ ...estado })
  const todo = { ...estado, ...r0 }

  useTeamrosterpanelSync(todo)
  return (
    <section id="plantilla" className="rounded-3xl border border-[var(--ax-line)] bg-[var(--ax-surface)] p-6 sm:p-8">
      <TeamrosterpanelBlock1 vm={todo} />
    </section>
  )
}
