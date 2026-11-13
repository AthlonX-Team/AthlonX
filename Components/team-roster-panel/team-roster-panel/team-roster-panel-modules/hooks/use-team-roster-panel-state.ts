'use client'

import { useState } from 'react'
import { RosterMember } from '../../../types'
import type { createTeamrosterpanelPart1 } from '../actions/part-1'

// Estado y valores derivados de team-roster-panel.
export function useTeamrosterpanelState({ teamId }: { teamId?: string }) {
  const [roster, setRoster] = useState<RosterMember[]>([])
  const [adding, setAdding] = useState(false)
  const [editingUserId, setEditingUserId] = useState<string | null>(null)
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  return {
    teamId,
    roster,
    setRoster,
    adding,
    setAdding,
    editingUserId,
    setEditingUserId,
    message,
    setMessage,
    loading,
    setLoading,
  }
}

export type TeamrosterpanelVm = ReturnType<typeof useTeamrosterpanelState> & ReturnType<typeof createTeamrosterpanelPart1>
