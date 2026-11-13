'use client'

import { useState } from 'react'
import { useAdminAccess } from '../../../../../Components/admin/admin-shell'
import { StaffRole } from '../../../../../lib/admin'
import { Member, TempAccount } from '../_components/types'

// Estado y valores derivados de page.
export function usePageState() {
  const access = useAdminAccess()
  const caller = access?.role ?? null
  const [members, setMembers] = useState<Member[]>([])
  const [email, setEmail] = useState('')
  const [newRole, setNewRole] = useState<StaffRole>('colaborador')
  const [saving, setSaving] = useState(false)
  const [temp, setTemp] = useState<TempAccount | null>(null)
  const [confirmId, setConfirmId] = useState<string | null>(null)
  const [confirmText, setConfirmText] = useState('')
  const [message, setMessage] = useState<{ tone: 'success' | 'danger'; text: string } | null>(null)
  return {
    access,
    caller,
    members,
    setMembers,
    email,
    setEmail,
    newRole,
    setNewRole,
    saving,
    setSaving,
    temp,
    setTemp,
    confirmId,
    setConfirmId,
    confirmText,
    setConfirmText,
    message,
    setMessage,
  }
}
