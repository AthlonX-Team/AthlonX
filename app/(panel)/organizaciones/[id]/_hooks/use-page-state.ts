'use client'

import { useParams, useRouter } from 'next/navigation'
import { useState } from 'react'
import { OrganizationPayload, Team, TournamentFilter } from '../_components/types'

// Estado y valores derivados de page.
export function usePageState() {
  const params = useParams<{ id: string }>()
  const router = useRouter()
  const [data, setData] = useState<OrganizationPayload | null>(null)
  const [tournamentFilter, setTournamentFilter] = useState<TournamentFilter>('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [watermark, setWatermark] = useState<string | null>(null)
  const [featuredTeams, setFeaturedTeams] = useState<Team[]>([])
  return {
    params,
    router,
    data,
    setData,
    tournamentFilter,
    setTournamentFilter,
    loading,
    setLoading,
    error,
    setError,
    watermark,
    setWatermark,
    featuredTeams,
    setFeaturedTeams,
  }
}
