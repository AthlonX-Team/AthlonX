'use client'

import { Candidate } from './types'

// Resultados de la búsqueda de personas para invitar a la división.
export function DivisionCandidateList({ searchLoading, candidates, onPick }: { searchLoading: boolean; candidates: Candidate[]; onPick: (candidate: Candidate) => void }) {
  return (
      <div className="absolute left-0 right-0 top-11 z-30 overflow-hidden rounded-lg border border-[#31556b] bg-[#0d1d2b] shadow-2xl">
        {searchLoading ? (
          <p className="p-3 text-xs text-slate-500">Buscando...</p>
        ) : candidates.length ? (
          candidates.map((candidate) => (
            <button
              key={candidate.id}
              type="button"
              onClick={() => onPick(candidate)}
              className="flex w-full cursor-pointer items-center gap-2 p-2 text-left hover:bg-white/5"
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded bg-[#b4ff45] text-xs font-bold text-[#07131e]">
                {candidate.avatar_url ? <img src={candidate.avatar_url} alt="" className="h-full w-full object-cover" /> : candidate.full_name.slice(0, 1).toUpperCase()}
              </span>
              <span className="min-w-0">
                <span className="block truncate text-xs font-semibold text-white">{candidate.full_name}</span>
                <span className="block truncate text-[10px] text-slate-400">
                  {candidate.username ? `@${candidate.username}` : 'Sin usuario'} · {candidate.athlonx_code || 'Código pendiente'}
                </span>
              </span>
            </button>
          ))
        ) : (
          <p className="p-3 text-xs text-slate-500">No hay personas disponibles.</p>
        )}
      </div>
  )
}
