'use client'

import { ChevronRight, Search } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { supabase } from '../../../lib/supabase';
import { Button, Card, CardHeader, cx, initialsOf } from '../../mi-equipo/ui';
import { Chip } from '../../organizacion/plan-ui/chip';
import { OrganizationNode, OrganizationOption } from '../types';
import { relationshipLabels } from './organization-hierarchy-panel-modules/sections/block-1';
import { createOrganizationhierarchypanelPart1 } from './organization-hierarchy-panel-modules/actions/part-1';
import { useOrganizationhierarchypanelState } from './organization-hierarchy-panel-modules/hooks/use-organization-hierarchy-panel-state';
import { useOrganizationhierarchypanelSync } from './organization-hierarchy-panel-modules/hooks/use-organization-hierarchy-panel-sync';
import { OrganizationhierarchypanelBlock1 } from './organization-hierarchy-panel-modules/sections/block-1';

export function OrganizationHierarchyPanel({ rootOrganizationId }: { rootOrganizationId: string }) {
  const estado = useOrganizationhierarchypanelState({ rootOrganizationId })
  const r0 = createOrganizationhierarchypanelPart1({ ...estado })
  const todo = { ...estado, ...r0 }

  useOrganizationhierarchypanelSync(todo)
  return (
<Card className="flex flex-col gap-[18px]">
      <OrganizationhierarchypanelBlock1 vm={todo} />
      </Card>
  )
}
