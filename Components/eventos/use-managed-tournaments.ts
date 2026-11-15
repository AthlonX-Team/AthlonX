'use client'

import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'

export type ManagedTournament = { id: string; startsAt: string; endsAt: string; tournamentId: string; name: string; coverUrl: string | null; status: string }

type GrantRow = {
  id: string
  role: string
  starts_at: string
  ends_at: string
  tournament: { id: string; name: string; cover_url: string | null; status: string } | Array<{ id: string; name: string; cover_url: string | null; status: string }> | null
}

// Permisos vigentes de árbitro o juez en torneos (tournament_staff_grants). No dependen de un equipo.
export function useManagedTournaments() {
  const [tournaments, setTournaments] = useState<ManagedTournament[]>([])
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    async function load() {
      if (!supabase) return
      const { data: userData } = await supabase.auth.getUser()
      if (!userData.user) return
      const { data, error: grantsError } = await supabase
        .from('tournament_staff_grants')
        .select('id, role, starts_at, ends_at, tournament:tournaments(id, name, cover_url, status)')
        .eq('staff_user_id', userData.user.id)
        .is('revoked_at', null)
        .gte('ends_at', new Date().toISOString())
        .order('ends_at', { ascending: true })
      if (!active) return
      if (grantsError) return setError(grantsError.message)
      setTournaments(
        ((data ?? []) as unknown as GrantRow[]).flatMap((row) => {
          const tournament = Array.isArray(row.tournament) ? row.tournament[0] : row.tournament
          if (!tournament || row.role !== 'arbitro') return []
          return [{ id: row.id, startsAt: row.starts_at, endsAt: row.ends_at, tournamentId: tournament.id, name: tournament.name, coverUrl: tournament.cover_url, status: tournament.status }]
        })
      )
    }
    void load()
    return () => {
      active = false
    }
  }, [])

  return { tournaments, error }
}
