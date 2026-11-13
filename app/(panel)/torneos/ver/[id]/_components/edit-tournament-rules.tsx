'use client'

import { Dispatch, SetStateAction } from 'react'
import { axField } from './ax-classes'
import { PointRules, Tournament } from '../_lib/types'

// Puntaje de la disciplina: puntos por victoria, empate y derrota para la tabla del torneo.
export function EditTournamentRules({
  tournament,
  rules,
  setRules,
  rulesChanged,
}: {
  tournament: Tournament
  rules: PointRules
  setRules: Dispatch<SetStateAction<PointRules>>
  rulesChanged: boolean
}) {
  return (
    <section id="tor-reglas" className="scroll-mt-6 rounded-[20px] border border-[var(--ax-line)] bg-[var(--ax-surface)] p-5 sm:p-6">
      <p className="text-[11px] font-bold uppercase tracking-[.12em] text-[var(--ax-accent-text)]">Puntaje</p>
      <h3 className="mt-1.5 font-display text-2xl uppercase leading-none text-[var(--ax-text)]">Reglas de {tournament.discipline?.name || 'la disciplina'}</h3>
      <p className="mt-2 text-[13px] text-[var(--ax-muted)]">Puntos por resultado para la tabla de posiciones de este torneo.</p>
      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        {(
          [
            ['win', 'Victoria'],
            ['draw', 'Empate'],
            ['loss', 'Derrota'],
          ] as const
        ).map(([key, label]) => (
          <label key={key} className="block text-[13px] font-semibold text-[var(--ax-text)]">
            {label}
            <input
              type="number"
              min="0"
              step="1"
              required
              value={rules[key]}
              onChange={(event) => setRules({ ...rules, [key]: Number(event.target.value) })}
              className={`mt-2 w-full ${axField}`}
            />
          </label>
        ))}
      </div>
      {rulesChanged && (
        <div role="alert" className="mt-4 flex gap-2 rounded-[10px] border border-amber-300/40 bg-amber-300/10 p-3 text-[13px] text-amber-300">
          <span className="font-bold">Advertencia:</span>
          <span>al guardar, la tabla de posiciones de todas las divisiones se recalculará con estos puntos.</span>
        </div>
      )}
    </section>
  )
}
