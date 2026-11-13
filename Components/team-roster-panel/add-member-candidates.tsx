'use client'

import { Candidate, MemberRole, RosterMember } from './types'

// Resultados de la búsqueda de personas: la lista para invitar o el aviso si ya tienen el rol.
export function AddMemberCandidates({
  query,
  roster,
  selectedRole,
  candidates,
  searchLoading,
  onPick,
}: {
  query: string
  roster: RosterMember[]
  selectedRole: MemberRole
  candidates: Candidate[]
  searchLoading: boolean
  onPick: (candidate: Candidate) => void
}) {
  const normalizedQuery = query.trim().replace(/^@/, '').toLowerCase()
  const linkedMatches = normalizedQuery
    ? roster.filter((member) => member.role === selectedRole && [member.full_name, member.username, member.athlonx_code].some((value) => value?.toLowerCase().includes(normalizedQuery)))
    : []
  return (
    <div className="absolute left-0 right-0 top-12 z-30 overflow-hidden rounded-lg border border-[#31556b] bg-[#0d1d2b] shadow-2xl">
      {searchLoading ? (
        <p className="px-3 py-3 text-sm text-slate-500">Buscando personas...</p>
      ) : candidates.length ? (
        candidates.map((candidate) => (
          <button key={candidate.id} type="button" onClick={() => onPick(candidate)} className="flex w-full cursor-pointer items-center gap-3 px-3 py-3 text-left hover:bg-white/5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#b4ff45] text-sm font-bold text-[#07131e]">
              {candidate.avatar_url ? <img src={candidate.avatar_url} alt="" className="h-full w-full object-cover" /> : candidate.full_name.slice(0, 1).toUpperCase()}
            </span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold text-white">{candidate.full_name}</span>
              <span className="block truncate text-xs text-slate-400">
                {candidate.username ? `@${candidate.username}` : 'Sin usuario'} · {candidate.athlonx_code || 'Código pendiente'}
              </span>
            </span>
          </button>
        ))
      ) : linkedMatches.length ? (
        <p className="px-3 py-3 text-sm text-slate-400">{linkedMatches[0].full_name} ya tiene este rol en el equipo.</p>
      ) : (
        <p className="px-3 py-3 text-sm text-slate-500">No hay personas disponibles con ese criterio.</p>
      )}
    </div>
  )
}
