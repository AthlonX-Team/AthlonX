'use client'

import { useEffect, useState } from 'react'
import { basketballCanFinish, basketballElapsed } from '../lib/basketball'
import { clockText, phaseSteps, sportClocks } from '../lib/match-clock'
import { PhaseBar } from './match-clock-ui'
import { BasketballGameEvents } from './basketball-game-events'
import { BasketballGameTeam } from './basketball-game-team'
import { Data, Game, Run, button, panel, secondary } from './basketball-panels-shared'

// Partido de 3x3: reloj, equipos con su plantilla y sustituciones, acciones del organizador y eventos.
export function BasketballGame({ match: m, data, owner, pending, run }: { match: Game; data: Data; owner: boolean; pending: boolean; run: Run }) {
  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [])
  const elapsed = basketballElapsed(m, now)
  const extra = m.match_phase === 'extra_time'
  const limit = (extra ? data.settings.overtime_minutes : data.settings.period_minutes) * 60
  const block = extra ? Math.floor(elapsed / limit) + 1 : 1
  const seconds = extra ? limit - (elapsed % limit) : Math.max(0, limit - elapsed)
  const live = m.status === 'live' && !m.is_paused && (extra || elapsed < limit)
  const finished = m.status === 'finished'
  const events = data.events.filter((e) => e.match_id === m.id)
  const action = (p_action: string, args = {}) => run('basketball_match_action', { p_match_id: m.id, p_version: m.basketball_version, p_action, ...args })

  return (
    <article className={panel}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs font-bold uppercase tracking-widest text-[#b4ff45]">
          {m.scheduled_time?.slice(0, 5)} · {finished ? 'Resultado bloqueado' : extra ? `Prórroga · Bloque ${block}` : 'Periodo único'}
        </p>
        <p className="font-mono text-3xl">
          {clockText(seconds)} <span className="text-xs text-slate-400">{finished ? 'Final' : live ? 'En juego' : 'Detenido'}</span>
        </p>
      </div>
      <PhaseBar
        steps={phaseSteps(sportClocks.basketball, {
          status: m.status,
          period: extra ? 'extra_first_half' : 'first_half',
          matchPhase: extra ? 'extra_time' : 'regular',
          isPaused: m.is_paused,
        })}
      />
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        {[m.local_team_id, m.visitor_team_id].map((id, index) => (
          <BasketballGameTeam
            key={id}
            id={id}
            index={index}
            match={m}
            data={data}
            owner={owner}
            pending={pending}
            live={live}
            finished={finished}
            events={events}
            action={action}
          />
        ))}
      </div>
      {owner && !finished && (
        <div className="mt-5 flex flex-wrap gap-3">
          <button
            disabled={pending || (!extra && elapsed >= limit && m.is_paused)}
            onClick={() => void action(m.status === 'live' && !m.is_paused ? 'pause' : 'start')}
            className={secondary}
          >
            {m.status === 'live' && !m.is_paused ? 'Pausar reloj' : m.status === 'scheduled' ? 'Iniciar periodo' : 'Reanudar reloj'}
          </button>
          {!extra && elapsed >= limit && m.local_score === m.visitor_score && (
            <button disabled={pending} onClick={() => void action('overtime')} className={button}>
              Preparar tiempo extra
            </button>
          )}
          <button disabled={pending || !basketballCanFinish(m, data.settings, elapsed)} onClick={() => void action('finish')} className={button}>
            Confirmar resultado y avanzar
          </button>
        </div>
      )}
      <BasketballGameEvents events={events} data={data} owner={owner} finished={finished} action={action} pending={pending} />
    </article>
  )
}
