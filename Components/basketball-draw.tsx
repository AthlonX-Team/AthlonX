'use client'

import { useEffect, useState } from 'react'
import { basketballShuffle } from '../lib/basketball'
import { Data, Run, button, input, panel, secondary } from './basketball-panels-shared'

// Cuadro de eliminación directa de 3x3: sorteo o cruces manuales antes de publicar, y el cuadro después.
export function BasketballDraw({
  data,
  owner,
  pending,
  run,
  tournamentId,
  mode,
}: {
  data: Data
  owner: boolean
  pending: boolean
  run: Run
  tournamentId: string
  mode?: 'automatic' | 'manual'
}) {
  const [ids, setIds] = useState<string[]>([])
  // En modo manual los cruces parten del orden de inscripción y se ajustan a mano.
  const teamKey = data.teams.map((t) => t.id).join(',')
  useEffect(() => {
    const teamIds = teamKey ? teamKey.split(',') : []
    setIds(mode === 'manual' && teamIds.length === 16 ? teamIds : [])
  }, [mode, teamKey])
  const published = data.stages.length > 0
  const eligible = data.teams.length === 16 && data.teams.every((t) => t.colors?.trim() && t.roster.length >= 3 && t.roster.length <= 6)

  function swap(index: number, value: string) {
    setIds((current) => {
      const copy = [...current]
      const other = copy.indexOf(value)
      if (other < 0) return copy
      ;[copy[index], copy[other]] = [copy[other], copy[index]]
      return copy
    })
  }

  return (
    <section className={panel}>
      <h2 className="font-heading text-3xl font-bold">Cuadro de eliminación directa</h2>
      {!published ? (
        <BasketballSeeding data={data} owner={owner} pending={pending} run={run} tournamentId={tournamentId} mode={mode} ids={ids} setIds={setIds} eligible={eligible} swap={swap} />
      ) : (
        <BasketballBracketView data={data} />
      )}
    </section>
  )
}

// Antes de publicar: sorteo de los 16 equipos o cruces manuales, y ajuste de los octavos.
function BasketballSeeding({
  data,
  owner,
  pending,
  run,
  tournamentId,
  mode,
  ids,
  setIds,
  eligible,
  swap,
}: {
  data: Data
  owner: boolean
  pending: boolean
  run: Run
  tournamentId: string
  mode?: 'automatic' | 'manual'
  ids: string[]
  setIds: (value: string[]) => void
  eligible: boolean
  swap: (index: number, value: string) => void
}) {
  return (
    <>
      <p className="mt-3 text-sm leading-6 text-slate-400">
        Sortea los 16 equipos y ajusta los octavos antes de publicar. Al elegir un equipo en otro cruce, ambos intercambian su posición. Publicar cierra los ajustes
        del cuadro y sus plantillas.
      </p>
      {owner && (
        <div className="mt-5 space-y-5">
          {mode !== 'manual' && (
            <button disabled={pending || data.teams.length !== 16} onClick={() => setIds(basketballShuffle(data.teams.map((t) => t.id)))} className={secondary}>
              Sortear 16 equipos{ids.length ? ' de nuevo' : ''}
            </button>
          )}
          {mode === 'manual' && data.teams.length !== 16 && <p className="text-sm text-orange-200">Se necesitan 16 equipos inscritos para armar los cruces.</p>}
          {!eligible && <p className="text-sm text-orange-200">Completa 16 equipos, colores distintivos y plantillas de 3 a 6 jugadores antes de publicar.</p>}
          {ids.length === 16 && (
            <>
              <div className="grid gap-4 md:grid-cols-2">
                {Array.from({ length: 8 }, (_, i) => (
                  <div key={i} className="rounded-lg border border-[#31556b] p-4">
                    <p className="text-xs font-bold text-[#b4ff45]">Octavos · Partido {i + 1}</p>
                    {[i * 2, i * 2 + 1].map((index) => (
                      <label key={index} className="mt-2 block text-xs text-slate-400">
                        {index % 2 ? 'Visitante' : 'Local'}
                        <select disabled={pending} className={input} value={ids[index]} onChange={(e) => swap(index, e.target.value)}>
                          {data.teams.map((t) => (
                            <option key={t.id} value={t.id}>
                              {t.name}
                            </option>
                          ))}
                        </select>
                      </label>
                    ))}
                  </div>
                ))}
              </div>
              <button disabled={pending || !eligible} onClick={() => void run('publish_basketball_bracket', { p_tournament_id: tournamentId, p_team_ids: ids })} className={button}>
                Publicar cuadro y generar fixture
              </button>
            </>
          )}
        </div>
      )}
    </>
  )
}

// Cuadro publicado: una columna por ronda, con marcador y estado de cada cruce.
function BasketballBracketView({ data }: { data: Data }) {
  const name = (id: string | null) => data.teams.find((t) => t.id === id)?.name || 'Por definir'
  return (
    <div className="mt-8 grid gap-4 overflow-x-auto pb-3 lg:grid-cols-4">
      {data.stages.map((s) => (
        <div key={s.id} className="min-w-[230px]">
          <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-[#b4ff45]">{s.name}</h3>
          <div className="space-y-3">
            {data.bracket
              .filter((b) => b.stage_id === s.id)
              .map((b) => {
                const m = data.matches.find((match) => match.id === b.source_match_id)
                const showScore = Boolean(m && (m.status === 'live' || m.status === 'finished'))
                return (
                  <article key={b.id} className="rounded-lg border border-[#31556b] bg-[#07131e] p-3 text-sm text-white">
                    {[b.local_team_id, b.visitor_team_id].map((id, i) => (
                      <p key={i} className={`flex items-center justify-between gap-2 ${i ? 'my-1 border-t border-[#31556b] pt-1' : ''}`}>
                        <span className={id && b.winner_team_id === id ? 'font-bold text-[#b4ff45]' : ''}>{name(id)}</span>
                        {showScore && m && <strong className="text-lg text-[#b4ff45]">{i === 0 ? m.local_score : m.visitor_score}</strong>}
                      </p>
                    ))}
                    {m && <p className="mt-2 text-xs text-slate-400">{m.scheduled_time?.slice(0, 5) || 'Hora por definir'}</p>}
                    <span className="mt-2 inline-block text-xs text-slate-500">{m?.status === 'finished' ? 'Resuelto' : m?.status === 'live' ? 'En juego' : 'Pendiente'}</span>
                  </article>
                )
              })}
          </div>
        </div>
      ))}
    </div>
  )
}
