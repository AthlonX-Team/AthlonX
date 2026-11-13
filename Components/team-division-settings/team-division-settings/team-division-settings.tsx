'use client'

import { Edit3, Layers3, Plus, Save, Trash2, UserPlus } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { supabase } from '../../../lib/supabase';
import { DivisionInviteForm } from '../division-invite-form';
import { DivisionPlayers } from '../division-players';
import { DivisionStaff } from '../division-staff';
import { DivisionMember, TeamDivision, TeamPlayer } from '../types';
import { DIVISION_OPTIONS } from '../utils';
import { createTeamdivisionsettingsPart1 } from './team-division-settings-modules/actions/part-1';
import { createTeamdivisionsettingsPart2 } from './team-division-settings-modules/actions/part-2';
import { useTeamdivisionsettingsState } from './team-division-settings-modules/hooks/use-team-division-settings-state';
import { useTeamdivisionsettingsSync } from './team-division-settings-modules/hooks/use-team-division-settings-sync';
import { TeamdivisionsettingsBlock1 } from './team-division-settings-modules/sections/block-1';

export function TeamDivisionSettings({ teamId, canManageDivisions = true, canManageRoster = canManageDivisions }: { teamId?: string; canManageDivisions?: boolean; canManageRoster?: boolean }) {
  const estado = useTeamdivisionsettingsState({ teamId, canManageDivisions, canManageRoster })
  const r0 = createTeamdivisionsettingsPart1({ ...estado })
  const r1 = createTeamdivisionsettingsPart2({ ...estado, ...r0 })
  const todo = { ...estado, ...r0, ...r1 }

  useTeamdivisionsettingsSync(todo)
  return (
<section className="mt-8 rounded-3xl border border-[#1f4057] bg-[#0b1d2c] p-6 sm:p-8">
      <TeamdivisionsettingsBlock1 vm={todo} />
      </section>
  )
}
