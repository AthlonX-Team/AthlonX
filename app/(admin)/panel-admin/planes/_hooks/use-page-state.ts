'use client'

import { useState } from 'react'
import { useAdminAccess } from '../../../../../Components/admin/admin-shell'
import { hasPermission } from '../../../../../lib/admin'
import { Draft, Group, Plan } from '../_components/types'

// Estado y valores derivados de page.
export function usePageState() {
  const access = useAdminAccess()
  const canEdit = hasPermission(access, 'planes')
  const [plans, setPlans] = useState<Plan[]>([])
  const [group, setGroup] = useState<Group>('persona')
  const [draft, setDraft] = useState<Draft | null>(null)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ tone: 'success' | 'danger'; text: string } | null>(null)
  return {
    access,
    canEdit,
    plans,
    setPlans,
    group,
    setGroup,
    draft,
    setDraft,
    saving,
    setSaving,
    message,
    setMessage,
  }
}
