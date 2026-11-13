'use client'

import { Info, Search } from 'lucide-react'
import { useEffect, useState } from 'react'
import { supabase } from '../../../lib/supabase'
import { Avatar, Button, ButtonLink, Card, CardHeader } from '../../mi-equipo/ui'
import { Chip } from '../../organizacion/plan-ui/chip'
import { LimitMeter } from '../../organizacion/plan-ui/limit-meter'
import { upgradeHref } from '../../organizacion/plan-ui/utils'
import { DirectPerson, Profile } from '../types'
import { createOrganizationdirectpeoplepanelPart1 } from './organization-direct-people-panel-modules/actions/part-1'
import { useOrganizationdirectpeoplepanelState } from './organization-direct-people-panel-modules/hooks/use-organization-direct-people-panel-state'
import { useOrganizationdirectpeoplepanelSync } from './organization-direct-people-panel-modules/hooks/use-organization-direct-people-panel-sync'
import { OrganizationdirectpeoplepanelBlock1 } from './organization-direct-people-panel-modules/sections/block-1'

export function OrganizationDirectPeoplePanel({
  organizationId,
  planName,
  staffLimit,
  staffUsed,
  onChanged,
}: {
  organizationId?: string
  planName?: string
  staffLimit?: number | null
  staffUsed?: number
  onChanged?: () => void
}) {
  const estado = useOrganizationdirectpeoplepanelState({ organizationId, planName, staffLimit, staffUsed, onChanged })
  const r0 = createOrganizationdirectpeoplepanelPart1({ ...estado })
  const todo = { ...estado, ...r0 }

  useOrganizationdirectpeoplepanelSync(todo)
  return (
    <Card className="flex flex-col gap-[18px]">
      <OrganizationdirectpeoplepanelBlock1 vm={todo} />
    </Card>
  )
}
