'use client'

import { Info } from 'lucide-react';
import { useEffect, useState } from 'react';
import { supabase } from '../../../../lib/supabase';
import { Button, ButtonLink, Card, CardHeader, FieldLabel, Notice, PageHeader, inputClass } from '../../../mi-equipo/ui';
import { LimitMeter } from '../../plan-ui/limit-meter';
import { LockedFeature } from '../../plan-ui/locked-feature';
import { TeamsTabs } from '../../plan-ui/teams-tabs';
import { downloadCsv, hasFlag, printReport } from '../../plan-ui/utils';
import { ActiveOrganization } from '../../plan-ui/types';
import { TournamentRow } from '../tournament-row';
import { OrgTournament, Sponsor } from '../tournament-row';
import { formatLabels, isLeague, statusLabels } from '../utils';
import { createOrgtournamentsviewPart1 } from './org-tournaments-view-modules/actions/part-1';
import { useOrgtournamentsviewState } from './org-tournaments-view-modules/hooks/use-org-tournaments-view-state';
import { useOrgtournamentsviewSync } from './org-tournaments-view-modules/hooks/use-org-tournaments-view-sync';
import { OrgtournamentsviewBlock1 } from './org-tournaments-view-modules/sections/block-1';

export function OrgTournamentsView({ org }: { org: ActiveOrganization }) {
  const estado = useOrgtournamentsviewState({ org })
  const r0 = createOrgtournamentsviewPart1({ ...estado })
  const todo = { ...estado, ...r0 }

  useOrgtournamentsviewSync(todo)
  return (
<main className="ax-v2 min-h-screen bg-transparent text-[var(--ax-text)] lg:ml-64">
      <OrgtournamentsviewBlock1 vm={todo} />
      </main>
  )
}
