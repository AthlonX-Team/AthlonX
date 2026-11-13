'use client'

import { Trash2 } from 'lucide-react'
import type { FixturesVm } from '../_hooks/use-fixtures-section'

type FixtureMatch = FixturesVm['fixtureMatches'][number]

// Partidos de una fecha: texto con hora, o selectores de equipos y hora cuando la fecha está en edición.
export function FixtureMatchList({ vm, matches, isEditing }: { vm: FixturesVm; matches: FixtureMatch[]; isEditing: boolean }) {
  const { draftPairs, teams, draftTimes, setDraftPairs, setDraftTimes, setDeleteMatchId } = vm
  return (
    <div className="mt-3 divide-y divide-white/10">
      {matches.map((match) => {
        const pair = draftPairs[match.id] || { localTeamId: match.local_team_id, visitorTeamId: match.visitor_team_id }
        const divisionId = teams.find((team) => team.id === match.local_team_id)?.division_id || teams.find((team) => team.id === match.visitor_team_id)?.division_id
        const options = Array.from(new Map(teams.filter((team) => team.division_id === divisionId).map((team) => [team.id, team])).values())
        return (
          <div key={match.id} className="grid gap-3 py-3 sm:grid-cols-[120px_1fr_140px] sm:items-center">
            <span className="text-xs font-bold uppercase tracking-wide text-slate-500">{match.division_name || 'General'}</span>
            {isEditing ? (
              <div className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
                <select
                  value={pair.localTeamId}
                  onChange={(event) => setDraftPairs((current) => ({ ...current, [match.id]: { ...pair, localTeamId: event.target.value } }))}
                  className="rounded-[5px] border border-[#31556b] bg-[#07131e] px-2 py-2 text-sm text-slate-200"
                >
                  <option value="">Local</option>
                  {options.map((team) => (
                    <option key={`local-${match.id}-${team.id}`} value={team.id}>
                      {team.name}
                    </option>
                  ))}
                </select>
                <select
                  value={pair.visitorTeamId}
                  onChange={(event) => setDraftPairs((current) => ({ ...current, [match.id]: { ...pair, visitorTeamId: event.target.value } }))}
                  className="rounded-[5px] border border-[#31556b] bg-[#07131e] px-2 py-2 text-sm text-slate-200"
                >
                  <option value="">Visitante</option>
                  {options
                    .filter((team) => team.id !== pair.localTeamId)
                    .map((team) => (
                      <option key={`visitor-${match.id}-${team.id}`} value={team.id}>
                        {team.name}
                      </option>
                    ))}
                </select>
                <button type="button" onClick={() => setDeleteMatchId(match.id)} className="rounded-[5px] border border-[#ff7d88]/50 px-2 py-2 text-[#ffb0b7]" title="Eliminar enfrentamiento">
                  <Trash2 size={15} />
                </button>
                <input
                  type="time"
                  value={draftTimes[match.id] || ''}
                  onChange={(event) => setDraftTimes((current) => ({ ...current, [match.id]: event.target.value }))}
                  className="rounded-[5px] border border-[#31556b] bg-[#07131e] px-2 py-2 text-sm text-slate-200 sm:col-span-3"
                />
              </div>
            ) : (
              <>
                <div className="font-semibold text-slate-100">
                  <span>{match.local_team_name}</span>
                  <span className="px-2 text-slate-500">vs.</span>
                  <span>{match.visitor_team_name}</span>
                </div>
                <span className="text-sm text-slate-400">{match.scheduled_time ? match.scheduled_time.slice(0, 5) : 'Hora por definir'}</span>
              </>
            )}
          </div>
        )
      })}
    </div>
  )
}
