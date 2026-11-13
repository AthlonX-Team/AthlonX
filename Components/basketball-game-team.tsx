'use client'

import { useState } from 'react'
import { BasketballEventType } from '../lib/basketball'
import { Data, Game, MatchEvent, button, eventLabels, input, secondary } from './basketball-panels-shared'

// Panel de un equipo en el partido: marcador, faltas, plantilla en cancha, eventos y sustituciones en pausa.
export function BasketballGameTeam({
  id,
  index,
  match: m,
  data,
  owner,
  pending,
  live,
  finished,
  events,
  action,
}: {
  id: string
  index: number
  match: Game
  data: Data
  owner: boolean
  pending: boolean
  live: boolean
  finished: boolean
  events: MatchEvent[]
  action: (p_action: string, args?: Record<string, unknown>) => Promise<boolean>
}) {
  const [players, setPlayers] = useState<Record<string, string>>({})
  const [out, setOut] = useState<Record<string, string>>({})
  const [incoming, setIncoming] = useState<Record<string, string>>({})
  const t = data.teams.find((team) => team.id === id)
  const lineup = data.lineups.filter((p) => p.fixture_id === m.fixture_id && p.team_id === id)
  const starters = t?.roster.filter((p) => lineup.some((l) => l.player_id === p.player_id && !l.is_substitute)) || []
  const bench = t?.roster.filter((p) => lineup.some((l) => l.player_id === p.player_id && l.is_substitute)) || []
  const fouls = events.filter((e) => e.team_id === id && e.event_type === 'basket_foul' && !e.is_corrected).length

  return (
    <section className="rounded-lg border border-[#31556b] bg-[#07131e] p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-heading text-2xl font-bold">{t?.name}</h3>
          <p className="mt-2 text-xs text-slate-400">{t?.colors}</p>
        </div>
        <strong className="font-display text-5xl text-[#b4ff45]">{index ? m.visitor_score : m.local_score}</strong>
      </div>
      <p className="mt-3 text-xs text-slate-400">Faltas: {fouls}</p>
      {lineup.length > 0 && (
        <p className="mt-3 text-xs leading-5 text-slate-400">
          En cancha: {starters.map((p) => p.full_name).join(', ')}
          <br />
          Suplentes: {bench.map((p) => p.full_name).join(', ') || 'Sin suplentes'}
        </p>
      )}
      {owner && !finished && (
        <>
          <label className="mt-4 block text-xs">
            Jugador (opcional para eventos de equipo)
            <select value={players[id] || ''} disabled={pending} onChange={(e) => setPlayers((p) => ({ ...p, [id]: e.target.value }))} className={input}>
              <option value="">Evento del equipo</option>
              {t?.roster.map((p) => (
                <option key={p.player_id} value={p.player_id}>
                  {p.full_name}
                </option>
              ))}
            </select>
          </label>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {(Object.keys(eventLabels) as BasketballEventType[]).map((type) => (
              <button
                key={type}
                disabled={pending || !live}
                className={type === 'basket_foul' ? secondary : button}
                onClick={() => void action('event', { p_team_id: id, p_event_type: type, p_player_id: players[id] || null })}
              >
                {eventLabels[type]}
              </button>
            ))}
          </div>
          {m.status === 'live' && m.is_paused && bench.length > 0 && (
            <div className="mt-5 border-t border-white/10 pt-4">
              <p className="text-xs font-bold">Sustitución durante la pausa</p>
              <label className="mt-2 block text-xs">
                Sale
                <select className={input} value={out[id] || ''} onChange={(e) => setOut((p) => ({ ...p, [id]: e.target.value }))}>
                  <option value="">Jugador en cancha</option>
                  {starters.map((p) => (
                    <option key={p.player_id} value={p.player_id}>
                      {p.full_name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="mt-2 block text-xs">
                Entra
                <select className={input} value={incoming[id] || ''} onChange={(e) => setIncoming((p) => ({ ...p, [id]: e.target.value }))}>
                  <option value="">Suplente</option>
                  {bench.map((p) => (
                    <option key={p.player_id} value={p.player_id}>
                      {p.full_name}
                    </option>
                  ))}
                </select>
              </label>
              <button
                disabled={pending || !out[id] || !incoming[id]}
                onClick={async () => {
                  if (await action('substitute', { p_team_id: id, p_player_id: out[id], p_player_in: incoming[id] })) {
                    setOut((p) => ({ ...p, [id]: '' }))
                    setIncoming((p) => ({ ...p, [id]: '' }))
                  }
                }}
                className={`${secondary} mt-3`}
              >
                Aplicar sustitución
              </button>
            </div>
          )}
        </>
      )}
    </section>
  )
}
