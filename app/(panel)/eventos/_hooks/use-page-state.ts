'use client'

import { useMemo, useState } from 'react'
import { AccountContext } from '../../../../lib/account-contexts/types'

// Estado y valores derivados de page.
export function usePageState() {
  const [tournaments, setTournaments] = useState<Tournament[]>([])
  const [disciplines, setDisciplines] = useState<Discipline[]>([])
  const [modalities, setModalities] = useState<Modality[]>([])
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('all')
  const [discipline, setDiscipline] = useState('all')
  const [currentUserId, setCurrentUserId] = useState('')
  const [organizationId, setOrganizationId] = useState('')
  const [sourceTeamId, setSourceTeamId] = useState('')
  const [activeContext, setActiveContext] = useState<AccountContext | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [visibleTournamentIds, setVisibleTournamentIds] = useState<string[] | null>(null)
  const [creating, setCreating] = useState(false)
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)
  const filteredTournaments = useMemo(() => {
    const term = query.trim().toLowerCase()
    return tournaments.filter((tournament) => {
      const isVisibleForOrganization = visibleTournamentIds === null || visibleTournamentIds.includes(tournament.id)
      const matchesDiscipline = discipline === 'all' || tournament.discipline_id === discipline
      const searchValues = [tournament.name, tournament.athlonx_code, tournament.slug, tournament.season, tournament.location, tournament.organizationName, tournament.teamName]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
      return isVisibleForOrganization && matchesDiscipline && (!term || searchValues.includes(term))
    })
  }, [discipline, query, tournaments, visibleTournamentIds])
  return {
    tournaments,
    setTournaments,
    disciplines,
    setDisciplines,
    modalities,
    setModalities,
    query,
    setQuery,
    status,
    setStatus,
    discipline,
    setDiscipline,
    currentUserId,
    setCurrentUserId,
    organizationId,
    setOrganizationId,
    sourceTeamId,
    setSourceTeamId,
    activeContext,
    setActiveContext,
    loading,
    setLoading,
    error,
    setError,
    visibleTournamentIds,
    setVisibleTournamentIds,
    creating,
    setCreating,
    visibleCount,
    setVisibleCount,
    filteredTournaments,
  }
}

export const PAGE_SIZE = 6
export const statusSegments = [
  { value: 'all', label: 'Todos' },
  { value: 'in_progress', label: 'En curso' },
  { value: 'published', label: 'Publicados' },
  { value: 'finished', label: 'Finalizados' },
]

export type Discipline = { id: string; name: string; code: string }
export type Modality = { id: string; name: string; code: string; discipline_id: string }
export type Tournament = {
  id: string
  name: string
  slug: string | null
  athlonx_code: string | null
  status: string
  is_quick: boolean
  season: string | null
  cover_url: string | null
  discipline_id: string | null
  modality_id: string | null
  created_by: string
  country: string | null
  location: string | null
  start_date: string | null
  end_date: string | null
  created_at: string
  organization_id: string | null
  organizer_team_id: string | null
  organizationName: string | null
  teamName: string | null
}
