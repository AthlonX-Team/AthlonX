'use client'

import { useState } from 'react'
import { Discipline, TeamForm } from '../../../types'
import { emptyForm } from '../../../utils'
import type { createTeamprofilesettingsPart1 } from '../actions/part-1'

// Estado y valores derivados de team-profile-settings.
export function useTeamprofilesettingsState({ teamId }: { teamId?: string }) {
  const [form, setForm] = useState<TeamForm>(emptyForm)
  const [disciplines, setDisciplines] = useState<Discipline[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  return {
    teamId,
    form,
    setForm,
    disciplines,
    setDisciplines,
    loading,
    setLoading,
    saving,
    setSaving,
    message,
    setMessage,
  }
}

export type TeamprofilesettingsVm = ReturnType<typeof useTeamprofilesettingsState> & ReturnType<typeof createTeamprofilesettingsPart1>
