'use client'

import { useState } from 'react'
import { Injury, Status } from '../../../types'
import type { createInjuriespanelPart1 } from '../actions/part-1'

// Estado y valores derivados de injuries-panel.
export function useInjuriespanelState() {
  const [injuries, setInjuries] = useState<Injury[]>([])
  const [userId, setUserId] = useState('')
  const [form, setForm] = useState({ name: '', description: '', recovery: '', status: 'en_recuperacion' as Status })
  const [diagnosis, setDiagnosis] = useState<File | null>(null)
  const [discharge, setDischarge] = useState<File | null>(null)
  const [saving, setSaving] = useState(false)
  const [registerOpen, setRegisterOpen] = useState(false)
  const [statusOpenFor, setStatusOpenFor] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  return {
    injuries,
    setInjuries,
    userId,
    setUserId,
    form,
    setForm,
    diagnosis,
    setDiagnosis,
    discharge,
    setDischarge,
    saving,
    setSaving,
    registerOpen,
    setRegisterOpen,
    statusOpenFor,
    setStatusOpenFor,
    error,
    setError,
    message,
    setMessage,
  }
}

export type InjuriespanelVm = ReturnType<typeof useInjuriespanelState> & ReturnType<typeof createInjuriespanelPart1>
