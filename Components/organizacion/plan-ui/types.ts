'use client'

import { AccountPlan } from '../../../lib/account-plans';

export type OrgUsage = { plan: string; code: string; limits: Record<string, number | null>; usage: Record<string, number> }
export type ActiveOrganization = {
  status: 'cargando' | 'sin-organizacion' | 'lista'
  organization: { id: string; name: string } | null
  plan: AccountPlan | null
  usage: OrgUsage | null
  reload: () => Promise<void>
}

// Organización del contexto activo, con su plan y el uso de sus límites.
