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
    <div className="absolute left-0 right-0 top-12 z-30 overflow-hidden rounded-lg border border-[var(--ax-line-strong)] bg-[var(--ax-surface)] shadow-2xl">
      {searchLoading ? (
        <p className="px-3 py-3 text-sm text-[var(--ax-muted)]">Buscando personas...</p>
      ) : candidates.length ? (
        candidates.map((candidate) => (
          <button key={candidate.id} type="button" onClick={() => onPick(candidate)} className="flex w-full cursor-pointer items-center gap-3 px-3 py-3 text-left hover:bg-[var(--ax-hover)]">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[var(--ax-accent)] text-sm font-bold text-[var(--ax-on-accent)]">
              {candidate.avatar_url ? <img src={candidate.avatar_url} alt="" className="h-full w-full object-cover" /> : candidate.full_name.slice(0, 1).toUpperCase()}
            </span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold text-[var(--ax-text)]">{candidate.full_name}</span>
              <span className="block truncate text-xs text-[var(--ax-muted)]">
                {candidate.username ? `@${candidate.username}` : 'Sin usuario'} · {candidate.athlonx_code || 'Código pendiente'}
              </span>
            </span>
          </button>
        ))
      ) : linkedMatches.length ? (
        <p className="px-3 py-3 text-sm text-[var(--ax-muted)]">{linkedMatches[0].full_name} ya tiene este rol en el equipo.</p>
      ) : (
        <p className="px-3 py-3 text-sm text-[var(--ax-muted)]">No hay personas disponibles con ese criterio.</p>
      )}
    </div>
  )
}
