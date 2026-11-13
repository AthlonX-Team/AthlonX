'use client'

import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { Avatar } from './ui'

export type InviteCandidate = { id: string; full_name: string; avatar_url: string | null; username: string | null; athlonx_code: string | null }

// Busca personas invitables mientras se escribe (con pausa de 250 ms); no busca si ya hay una persona elegida.
export function useInviteSearch(query: string, selected: InviteCandidate | null, setMessage: (value: { tone: 'danger'; text: string } | null) => void) {
  const [candidates, setCandidates] = useState<InviteCandidate[]>([])
  const [searching, setSearching] = useState(false)

  useEffect(() => {
    if (!supabase || selected || !query.trim()) {
      setCandidates([])
      setSearching(false)
      return
    }
    let active = true
    setSearching(true)
    const timer = window.setTimeout(async () => {
      const { data, error } = await supabase!.rpc('search_invitable_team_members', { p_query: query.trim(), p_limit: 20 })
      if (!active) return
      setSearching(false)
      if (error) {
        setMessage({ tone: 'danger', text: error.message })
        setCandidates([])
        return
      }
      setCandidates((data ?? []) as InviteCandidate[])
    }, 250)
    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [query, selected])

  return { candidates, searching }
}

// Resultados de búsqueda de personas para invitar; las que ya tienen ese rol aparecen deshabilitadas.
export function InviteCandidates({
  searching,
  candidates,
  taken,
  onPick,
}: {
  searching: boolean
  candidates: InviteCandidate[]
  taken: Set<string>
  onPick: (candidate: InviteCandidate) => void
}) {
  if (searching) return <p className="px-3 py-3 text-sm text-[var(--ax-muted)]">Buscando personas…</p>
  if (!candidates.length) return <p className="px-3 py-3 text-sm text-[var(--ax-muted)]">No encontramos personas con ese criterio.</p>
  return (
    <>
      {candidates.map((candidate) => {
        const already = taken.has(candidate.id)
        return (
          <button
            key={candidate.id}
            type="button"
            disabled={already}
            onClick={() => onPick(candidate)}
            className="flex w-full cursor-pointer items-center gap-3 rounded-lg px-2.5 py-2 text-left hover:bg-[var(--ax-hover)] disabled:cursor-not-allowed disabled:opacity-55"
          >
            <Avatar name={candidate.full_name} src={candidate.avatar_url} size={32} />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold text-[var(--ax-text)]">{candidate.full_name}</span>
              <span className="block truncate text-xs text-[var(--ax-muted)]">
                {candidate.username ? `@${candidate.username}` : 'Sin usuario'}
                {candidate.athlonx_code ? ` · ${candidate.athlonx_code}` : ''}
              </span>
            </span>
            {already && <span className="text-xs font-semibold text-[var(--ax-muted)]">Ya tiene este rol</span>}
          </button>
        )
      })}
    </>
  )
}
