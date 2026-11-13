'use client'

import { FormEvent, useState } from 'react'
import { Data, MatchEvent, eventLabels, input, secondary } from './basketball-panels-shared'

// Eventos del partido con su minuto y corrección con motivo, para el organizador.
export function BasketballGameEvents({
  events,
  data,
  owner,
  finished,
  action,
  pending,
}: {
  events: MatchEvent[]
  data: Data
  owner: boolean
  finished: boolean
  action: (p_action: string, args?: Record<string, unknown>) => Promise<boolean>
  pending: boolean
}) {
  const [correction, setCorrection] = useState('')
  const [reason, setReason] = useState('')
  if (events.length === 0) return null

  async function submitCorrection(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (await action('correct', { p_event_id: correction, p_reason: reason })) setCorrection('')
  }

  return (
    <details className="mt-5 border-t border-white/10 pt-4">
      <summary className="cursor-pointer text-sm font-bold">Eventos y correcciones ({events.length})</summary>
      <ul className="mt-4 max-h-72 space-y-3 overflow-y-auto">
        {events.map((e) => (
          <li key={e.id} className={`rounded-lg bg-[#07131e] p-3 text-sm ${e.is_corrected ? 'text-slate-500' : 'text-slate-300'}`}>
            <p>
              {data.teams.find((t) => t.id === e.team_id)?.name} · {eventLabels[e.event_type] || e.event_type} · {Math.floor(e.match_second / 60)}:
              {String(e.match_second % 60).padStart(2, '0')}
            </p>
            {e.player_id && <p className="mt-1 text-xs">{data.teams.flatMap((t) => t.roster).find((p) => p.player_id === e.player_id)?.full_name}</p>}
            {e.is_corrected ? (
              <p className="mt-1 text-xs">Corregido: {e.correction_reason}</p>
            ) : (
              owner &&
              !finished && (
                <button
                  onClick={() => {
                    setCorrection(e.id)
                    setReason('')
                  }}
                  className="mt-2 text-xs font-bold text-orange-200"
                >
                  Corregir con motivo
                </button>
              )
            )}
          </li>
        ))}
      </ul>
      {correction && owner && !finished && (
        <form onSubmit={submitCorrection} className="mt-4">
          <label className="text-sm">
            Motivo
            <input required className={input} value={reason} onChange={(e) => setReason(e.target.value)} />
          </label>
          <div className="mt-3 flex gap-3">
            <button disabled={pending || !reason.trim()} className={secondary}>
              Confirmar corrección
            </button>
            <button type="button" onClick={() => setCorrection('')} className={secondary}>
              Cancelar
            </button>
          </div>
        </form>
      )}
    </details>
  )
}
