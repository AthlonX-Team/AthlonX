'use client'

import { Info } from 'lucide-react'
import { useEffect, useState } from 'react'
import { callPanel, useAdminAccess } from '../../../../Components/admin/admin-shell'
import { Button, Card, CardHeader, FieldLabel, Notice, PageHeader, Segment, inputClass } from '../../../../Components/mi-equipo/ui'
import { formatUsd, hasPermission, promoStatus, validatePromo, normalizePromoCode } from '../../../../lib/admin'
import { Promo } from './_components/types'
import { endIso, planOptions, startIso, statusTone } from './_components/utils'
import { createPagePart1 } from './actions/page/part-1'
import { usePageState } from './_hooks/use-page-state'
import { usePageSync } from './_hooks/use-page-sync'
import { PageBlock1 } from './sections/page/block-1'

export default function PromocionesPage() {
  const estado = usePageState()
  const r0 = createPagePart1({ ...estado })
  const todo = { ...estado, ...r0 }
  const { canEdit } = todo

  if (!canEdit)
    return (
      <Notice tone="warning" icon={Info}>
        No tienes permiso para gestionar promociones.
      </Notice>
    )
  usePageSync(todo)
  return (
    <>
      <PageBlock1 vm={todo} />
    </>
  )
}
