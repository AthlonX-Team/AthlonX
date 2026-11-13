'use client'

import { Info } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { supabase } from '../../../../lib/supabase';
import { Button, ButtonLink, Card, CardHeader, FieldLabel, Notice, PageHeader, Select, inputClass } from '../../../mi-equipo/ui';
import { Chip } from '../../plan-ui/chip';
import { LimitMeter } from '../../plan-ui/limit-meter';
import { LockedFeature } from '../../plan-ui/locked-feature';
import { TeamsTabs } from '../../plan-ui/teams-tabs';
import { downloadCsv, hasFlag, printReport } from '../../plan-ui/utils';
import { ActiveOrganization } from '../../plan-ui/types';
import { Attendance, OrgTeam } from '../utils';
import { groups } from '../utils';
import { createOrgteamsviewPart1 } from './org-teams-view-modules/actions/part-1';
import { useOrgteamsviewState } from './org-teams-view-modules/hooks/use-org-teams-view-state';
import { useOrgteamsviewSync } from './org-teams-view-modules/hooks/use-org-teams-view-sync';
import { OrgteamsviewBlock1 } from './org-teams-view-modules/sections/block-1';

export function OrgTeamsView({ org }: { org: ActiveOrganization }) {
  const estado = useOrgteamsviewState({ org })
  const r0 = createOrgteamsviewPart1({ ...estado })
  const todo = { ...estado, ...r0 }

  useOrgteamsviewSync(todo)
  return (
<main className="ax-v2 min-h-screen bg-transparent text-[var(--ax-text)] lg:ml-64">
      <OrgteamsviewBlock1 vm={todo} />
      </main>
  )
}
