'use client'

import { Info } from 'lucide-react'
import { useEffect, useState } from 'react'
import { callPanel, useAdminAccess } from '../../../../Components/admin/admin-shell'
import { Button, Card, CardHeader, FieldLabel, Notice, PageHeader, Segment, inputClass } from '../../../../Components/mi-equipo/ui'
import { hasPermission, validatePlan, formatUsd } from '../../../../lib/admin'
import { Draft, Group, Plan } from './_components/types'
import { flagLabels, groups, limitLabels, toDraft } from './_components/utils'
import { createPagePart1 } from './actions/page/part-1'
import { usePageState } from './_hooks/use-page-state'
import { usePageSync } from './_hooks/use-page-sync'
import { PageBlock1 } from './sections/page/block-1'
import { PageBlock3 } from './sections/page/block-3'
import { PageBlock4 } from './sections/page/block-4'
import { PageBlock2 } from './sections/page/block-2'

export default function PlanesAdminPage() {
  const estado = usePageState()
  const r0 = createPagePart1({ ...estado })
  const todo = { ...estado, ...r0 }
  const { canEdit } = todo

  usePageSync(todo)
  if (!canEdit)
    return (
      <Notice tone="warning" icon={Info}>
        No tienes permiso para gestionar planes.
      </Notice>
    )
  return (
    <>
      <PageBlock1 vm={todo} />
      <PageBlock2 vm={todo} />
    </>
  )
}
