import { Clock3 } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { supabase } from '../../../lib/supabase'
import { StyledSelect } from '../../styled-select'
import { CallupEditorWithPickerV2 } from '../callup-editor-with-picker-v2'
import { CountdownCard } from '../countdown-card'
import { OwnerDeadlineManager } from '../owner-deadline-manager'
import { ReadOnlyCallups } from '../read-only-callups'
import { Callup, CallupPlayer, CallupRule, Division, FixtureDate, PendingSelection, RosterEntry, TeamStaff, TournamentMatch, TournamentTeam } from '../types'
import { UnsavedChangesDialog } from './sections/tournament-callups-panel/block-3'
import { defaultRule, displayStatus, formatFixtureDate, getFixtureDeadline, normalizeDivisionName, sameIds, toDateTimeLocal } from '../utils'
import { createTournamentcallupspanelPart1 } from './actions/tournament-callups-panel/part-1'
import { createTournamentcallupspanelPart2 } from './actions/tournament-callups-panel/part-2'
import { createTournamentcallupspanelPart3 } from './actions/tournament-callups-panel/part-3'
import { useTournamentcallupspanelState } from './_hooks/use-tournament-callups-panel-state'
import { useTournamentcallupspanelSync } from './_hooks/use-tournament-callups-panel-sync'
import { TournamentcallupspanelBlock1 } from './sections/tournament-callups-panel/block-1'
import { TournamentcallupspanelBlock2 } from './sections/tournament-callups-panel/block-2'
import { TournamentcallupspanelBlock3 } from './sections/tournament-callups-panel/block-3'

export function TournamentCallupsPanel({
  tournamentId,
  divisions: _divisions,
  teams,
  matches,
  rosters,
  isOwner,
  initialMatchId,
  initialTeamId,
  readOnly = false,
  managedTeamId,
  tournamentStartDate,
}: {
  tournamentId: string
  divisions: Division[]
  teams: TournamentTeam[]
  matches: TournamentMatch[]
  rosters: RosterEntry[]
  isOwner: boolean
  initialMatchId?: string
  initialTeamId?: string
  readOnly?: boolean
  managedTeamId?: string
  tournamentStartDate?: string | null
}) {
  const estado = useTournamentcallupspanelState({ tournamentId, divisions: _divisions, teams, matches, rosters, isOwner, initialMatchId, initialTeamId, readOnly, managedTeamId, tournamentStartDate })
  const r0 = createTournamentcallupspanelPart1({ ...estado })
  const r1 = createTournamentcallupspanelPart2({ ...estado, ...r0 })
  const r2 = createTournamentcallupspanelPart3({ ...estado, ...r0, ...r1 })
  const todo = { ...estado, ...r0, ...r1, ...r2 }

  useTournamentcallupspanelSync(todo)
  return (
    <section className="space-y-6 pt-6">
      <TournamentcallupspanelBlock1 vm={todo} />
      <TournamentcallupspanelBlock2 vm={todo} />
      <TournamentcallupspanelBlock3 vm={todo} />
    </section>
  )
}
