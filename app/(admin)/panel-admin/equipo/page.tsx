'use client'

import { Info } from 'lucide-react'
import { useEffect, useState } from 'react'
import { callPanel, useAdminAccess } from '../../../../Components/admin/admin-shell'
import { Button, Card, CardHeader, FieldLabel, Notice, PageHeader, Segment, inputClass } from '../../../../Components/mi-equipo/ui'
import { canCreateRole, permissionLabels, roleLabels, StaffRole } from '../../../../lib/admin'
import { TempPasswordBox } from './_components/temp-password-box'
import { Member, TempAccount } from './_components/types'
import { allPermissions } from './_components/utils'
import { createPagePart1 } from './actions/page/part-1'
import { usePageState } from './_hooks/use-page-state'
import { usePageSync } from './_hooks/use-page-sync'
import { PageBlock1 } from './sections/page/block-1'
import { PageBlock2 } from './sections/page/block-2'

export default function EquipoPage() {
  const estado = usePageState()
  const r0 = createPagePart1({ ...estado })
  const todo = { ...estado, ...r0 }
  const { caller } = todo

  usePageSync(todo)
  if (!caller || caller === 'colaborador') {
    return (
      <Notice tone="warning" icon={Info}>
        Solo el propietario y los administradores gestionan el equipo del panel.
      </Notice>
    )
  }
  return (
    <>
      <PageBlock1 vm={todo} />
      <PageBlock2 vm={todo} />
    </>
  )
}
