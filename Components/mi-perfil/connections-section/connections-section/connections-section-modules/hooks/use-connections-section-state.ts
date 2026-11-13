'use client'

import { useState } from 'react'
import { useSaveStatus } from '../../../../ui'
import { Channel, GoogleStatus } from '../../../utils'
import type { createConnectionssectionPart1 } from '../actions/part-1'

// Estado y valores derivados de connections-section.
export function useConnectionssectionState({ accountType = 'persona', accountId }: { accountType?: 'persona' | 'equipo' | 'organizacion'; accountId?: string }) {
  const [channel, setChannel] = useState<Channel>('app')
  const [syncAllowed, setSyncAllowed] = useState<boolean | null>(null)
  const [google, setGoogle] = useState<GoogleStatus>({ connected: false })
  const [googleBusy, setGoogleBusy] = useState(false)
  const [googleNotice, setGoogleNotice] = useState<{ tone: 'success' | 'neutral' | 'danger'; text: string } | null>(null)
  const [confirmDisconnect, setConfirmDisconnect] = useState(false)
  const status = useSaveStatus()
  const [reminderDefaults, setReminderDefaults] = useState<Record<string, number[]>>({})
  const [unlimitedReminders, setUnlimitedReminders] = useState(false)
  return {
    accountType,
    accountId,
    channel,
    setChannel,
    syncAllowed,
    setSyncAllowed,
    google,
    setGoogle,
    googleBusy,
    setGoogleBusy,
    googleNotice,
    setGoogleNotice,
    confirmDisconnect,
    setConfirmDisconnect,
    status,
    reminderDefaults,
    setReminderDefaults,
    unlimitedReminders,
    setUnlimitedReminders,
  }
}

export type ConnectionssectionVm = ReturnType<typeof useConnectionssectionState> & ReturnType<typeof createConnectionssectionPart1>
