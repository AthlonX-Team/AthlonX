'use client'

import { useState } from 'react'
import { useAdminAccess } from '../../../../../Components/admin/admin-shell'
import { hasPermission } from '../../../../../lib/admin'
import { Promo } from '../_components/types'

// Estado y valores derivados de page.
export function usePageState() {
  const access = useAdminAccess()
  const canEdit = hasPermission(access, 'promociones')
  const [promos, setPromos] = useState<Promo[]>([])
  const [editingId, setEditingId] = useState<string | null>(null)
  const [code, setCode] = useState('')
  const [type, setType] = useState<'percent' | 'fixed'>('percent')
  const [amount, setAmount] = useState('')
  const [plans, setPlans] = useState<string[]>(['pro_completo'])
  const [maxUses, setMaxUses] = useState('')
  const [starts, setStarts] = useState(() => new Date().toISOString().slice(0, 10))
  const [ends, setEnds] = useState('')
  const [active, setActive] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ tone: 'success' | 'danger'; text: string } | null>(null)
  return {
    access,
    canEdit,
    promos,
    setPromos,
    editingId,
    setEditingId,
    code,
    setCode,
    type,
    setType,
    amount,
    setAmount,
    plans,
    setPlans,
    maxUses,
    setMaxUses,
    starts,
    setStarts,
    ends,
    setEnds,
    active,
    setActive,
    saving,
    setSaving,
    message,
    setMessage,
  }
}
