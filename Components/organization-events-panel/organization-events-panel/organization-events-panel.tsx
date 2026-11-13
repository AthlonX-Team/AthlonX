import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { FormEvent, useEffect, useState, ReactNode } from 'react'
import { Badge, Button, Card, CardHeader, FieldLabel, IconButton, Notice, Select, cx, inputClass } from '../../mi-equipo/ui'
import { DateField } from '../../mi-perfil/ui'
import { PANAMA_CITIES, PANAMA_COUNTRY } from '../../../lib/location-options'
import { supabase } from '../../../lib/supabase'
import { footballEight } from '../../../lib/football-eight'
import { validateBasketballSettings } from '../../../lib/basketball'
import { isLeagueFormat, leagueFormats } from '../../../lib/league'
import { Discipline, Modality, ModalityRule } from '../types'
import { eventOptions, slugify } from '../utils'
import { createOrganizationeventspanelPart1 } from './actions/organization-events-panel/part-1'
import { createOrganizationeventspanelPart2 } from './actions/organization-events-panel/part-2'
import { createOrganizationeventspanelPart3 } from './actions/organization-events-panel/part-3'
import { useOrganizationeventspanelState } from './_hooks/use-organization-events-panel-state'
import { useOrganizationeventspanelSync } from './_hooks/use-organization-events-panel-sync'
import { OrganizationeventspanelBlock1 } from './sections/organization-events-panel/block-1'

export function OrganizationEventsPanel({
  organizationId,
  sourceTeamId,
  disciplines,
  onCreated,
  onClose,
}: {
  organizationId?: string
  sourceTeamId?: string
  disciplines: Discipline[]
  onCreated?: () => void
  onClose?: () => void
}) {
  const estado = useOrganizationeventspanelState({ organizationId, sourceTeamId, disciplines, onCreated, onClose })
  const r0 = createOrganizationeventspanelPart1({ ...estado })
  const r1 = createOrganizationeventspanelPart2({ ...estado, ...r0 })
  const r2 = createOrganizationeventspanelPart3({ ...estado, ...r0, ...r1 })
  const todo = { ...estado, ...r0, ...r1, ...r2 }

  useOrganizationeventspanelSync(todo)
  return (
    <Card labelledBy="create-event-title" className="ax-drop-in space-y-5">
      <OrganizationeventspanelBlock1 vm={todo} />
    </Card>
  )
}
