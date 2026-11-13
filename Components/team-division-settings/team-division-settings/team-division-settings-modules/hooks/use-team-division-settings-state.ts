'use client'

import { useMemo, useState } from 'react'
import { DivisionMember, TeamDivision, TeamPlayer } from '../../../types'
import { DIVISION_OPTIONS } from '../../../utils'

// Estado y valores derivados de team-division-settings.
export function useTeamdivisionsettingsState({
  teamId,
  canManageDivisions = true,
  canManageRoster = canManageDivisions,
}: {
  teamId?: string
  canManageDivisions?: boolean
  canManageRoster?: boolean
}) {
  const [divisions, setDivisions] = useState<TeamDivision[]>([])
  const [players, setPlayers] = useState<TeamPlayer[]>([])
  const [members, setMembers] = useState<DivisionMember[]>([])
  const [selectedDivisionId, setSelectedDivisionId] = useState<string | null>(null)
  const [editing, setEditing] = useState(false)
  const [showDivisionOptions, setShowDivisionOptions] = useState(false)
  const [showPlayerForm, setShowPlayerForm] = useState(false)
  const [showStaffForm, setShowStaffForm] = useState(false)
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [actionKey, setActionKey] = useState('')
  const [dirty, setDirty] = useState(false)
  const [message, setMessage] = useState('')
  const rosterActionsEnabled = canManageRoster && (!canManageDivisions || editing)
  const availableOptions = useMemo(() => DIVISION_OPTIONS.filter((option) => !divisions.some((division) => division.name === option.value)), [divisions])
  return {
    teamId,
    canManageDivisions,
    canManageRoster,
    divisions,
    setDivisions,
    players,
    setPlayers,
    members,
    setMembers,
    selectedDivisionId,
    setSelectedDivisionId,
    editing,
    setEditing,
    showDivisionOptions,
    setShowDivisionOptions,
    showPlayerForm,
    setShowPlayerForm,
    showStaffForm,
    setShowStaffForm,
    loading,
    setLoading,
    saving,
    setSaving,
    actionKey,
    setActionKey,
    dirty,
    setDirty,
    message,
    setMessage,
    rosterActionsEnabled,
    availableOptions,
  }
}
