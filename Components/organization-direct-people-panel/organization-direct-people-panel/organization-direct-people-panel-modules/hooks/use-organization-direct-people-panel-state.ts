'use client'

import { useState } from 'react'
import { DirectPerson, Profile } from '../../../types'
import type { createOrganizationdirectpeoplepanelPart1 } from '../actions/part-1'

// Estado y valores derivados de organization-direct-people-panel.
export function useOrganizationdirectpeoplepanelState({
  organizationId,
  planName,
  staffLimit,
  staffUsed,
  onChanged,
}: {
  organizationId?: string
  planName?: string
  staffLimit?: number | null
  staffUsed?: number
  onChanged?: () => void
}) {
  const [profiles, setProfiles] = useState<Profile[]>([])
  const [people, setPeople] = useState<DirectPerson[]>([])
  const [query, setQuery] = useState('')
  const [selectedProfile, setSelectedProfile] = useState<Profile | null>(null)
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [searching, setSearching] = useState(false)
  const used = staffUsed ?? 0
  const atLimit = staffLimit !== null && staffLimit !== undefined && used >= staffLimit
  return {
    organizationId,
    planName,
    staffLimit,
    staffUsed,
    onChanged,
    profiles,
    setProfiles,
    people,
    setPeople,
    query,
    setQuery,
    selectedProfile,
    setSelectedProfile,
    message,
    setMessage,
    loading,
    setLoading,
    searching,
    setSearching,
    used,
    atLimit,
  }
}

export type OrganizationdirectpeoplepanelVm = ReturnType<typeof useOrganizationdirectpeoplepanelState> & ReturnType<typeof createOrganizationdirectpeoplepanelPart1>
