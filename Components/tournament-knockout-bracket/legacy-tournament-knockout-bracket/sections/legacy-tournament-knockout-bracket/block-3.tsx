import type { LegacytournamentknockoutbracketVm } from '../../_hooks/legacy-tournament-knockout-bracket-vm';

export function LegacytournamentknockoutbracketBlock3({ vm }: { vm: LegacytournamentknockoutbracketVm }) {
  const { matches, stages, loading, teamById, matchesByStage } = vm
  return (
    <>
      {loading ? <p className="mt-8 text-slate-400">Cargando llave...</p> : stages.length === 0 ? (
              <p className="mt-8 text-slate-400">Todavía no hay una llave generada para esta división.</p>
            ) : (
              <div className="mt-8 grid gap-4 overflow-x-auto pb-3 lg:grid-cols-4">
                {stages.map((stage) => (
                  <div key={stage.id} className="min-w-[230px]">
                    <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-[#b4ff45]">
                      {stage.name}
                    </h3>
                    <div className="space-y-3">
                      {(matchesByStage.get(stage.id) || []).map((match) => {
                        const local = match.local_team_id ? teamById.get(match.local_team_id)?.name : match.local_source || 'Por definir'
                        const visitor = match.visitor_team_id ? teamById.get(match.visitor_team_id)?.name : match.visitor_source || 'Por definir'
                        const sourceMatch = match.source_match_id
                          ? matches.find((item) => item.id === match.source_match_id)
                          : null
                        // Muestra el marcador del partido real vinculado al cruce.
                        const scoreVisible = sourceMatch
                          && ['live', 'finished'].includes(sourceMatch.status)
                        return <article key={match.id} className="rounded-lg border border-[#31556b] bg-[#07131e] p-3 text-sm text-white">
                          <p className="flex items-center justify-between gap-2">
                            <span>{local}</span>
                            {scoreVisible && <strong className="text-lg text-[#b4ff45]">
                              {sourceMatch.local_score}
                            </strong>}
                          </p>
                          <p className="my-1 flex items-center justify-between gap-2 border-t border-[#31556b] pt-1">
                            <span>{visitor}</span>
                            {scoreVisible && <strong className="text-lg text-[#b4ff45]">
                              {sourceMatch.visitor_score}
                            </strong>}
                          </p>
                          {sourceMatch && <p className="mt-2 text-xs text-slate-400">
                            {sourceMatch.scheduled_time?.slice(0, 5) || 'Hora por definir'}
                            {' · '}
                            {sourceMatch.court_number
                              ? `Cancha ${sourceMatch.court_number}`
                              : 'Cancha por definir'}
                          </p>}
                          <span className="mt-2 inline-block text-xs text-slate-500">{match.status === 'bye' ? 'Avance automático' : match.status === 'finished' ? 'Resuelto' : 'Pendiente'}</span>
                        </article>
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
    </>
  )
}
