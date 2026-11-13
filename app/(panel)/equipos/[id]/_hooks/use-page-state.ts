'use client'

import { useParams, useRouter } from 'next/navigation'
import { useState } from 'react'
import { Label, Player, TeamDivision, TeamRecord, Tournament, TournamentFilter } from '../_components/types'

// Estado y valores derivados de page.
export function usePageState() {
  const params = useParams<{ id: string }>()
  const router = useRouter()
  const [team, setTeam] = useState<TeamRecord | null>(null)
  const [labels, setLabels] = useState<Label[]>([])
  const [players, setPlayers] = useState<Player[]>([])
  const [divisions, setDivisions] = useState<TeamDivision[]>([])
  const [tournaments, setTournaments] = useState<Tournament[]>([])
  const [tournamentFilter, setTournamentFilter] = useState<TournamentFilter>('all')
  const [rosterFilter, setRosterFilter] = useState<string>('all')
  const [watermark, setWatermark] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  return {
    params,
    router,
    team,
    setTeam,
    labels,
    setLabels,
    players,
    setPlayers,
    divisions,
    setDivisions,
    tournaments,
    setTournaments,
    tournamentFilter,
    setTournamentFilter,
    rosterFilter,
    setRosterFilter,
    watermark,
    setWatermark,
    loading,
    setLoading,
    error,
    setError,
  }
}
