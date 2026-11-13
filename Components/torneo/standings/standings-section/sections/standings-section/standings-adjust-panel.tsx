import { Check, Minus, Plus, X } from 'lucide-react'
import { Button, cx, FieldLabel, IconButton, inputClass } from '../../../../../mi-equipo/ui'
import { TeamCrest } from '../../../team-crest'
import type { StandingssectionVm } from '../../_hooks/standings-section-vm'

// Panel de ajuste de puntos por equipo: se confirma con la contraseña de la cuenta organizadora.
export function StandingsAdjustPanel({ vm }: { vm: StandingssectionVm }) {
  const { current, setPanel, draftAdjustments, setDraftAdjustments, reason, setReason, password, setPassword, saving, saveAdjustments } = vm
  return (
    <section aria-labelledby="adjust-panel-title" className="ax-drop-in rounded-[14px] border border-[var(--ax-accent-line)] bg-[var(--ax-surface)] p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <h2 id="adjust-panel-title" className="font-display text-2xl uppercase leading-none tracking-[.02em] text-[var(--ax-text)]">
            Ajustar puntos · {current.name}
          </h2>
          <p className="mt-1.5 text-[13px] text-[var(--ax-muted)]">
            Los puntos de los partidos no cambian: el ajuste se suma o resta al total y queda en el historial.
          </p>
        </div>
        <IconButton icon={X} label="Cerrar" size={36} onClick={() => setPanel(null)} />
      </div>
      <div className="mt-4 divide-y divide-[var(--ax-line)]">
        {current.rows.map((row) => {
          const value = Number(draftAdjustments[row.team.id] ?? row.adjustment)
          const set = (next: number) => setDraftAdjustments((currentDraft) => ({ ...currentDraft, [row.team.id]: next }))
          return (
            <div key={row.team.id} className="flex items-center gap-3 py-2.5">
              <TeamCrest team={row.team} size={28} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-[var(--ax-text)]">{row.team.name}</p>
                <p className="text-xs text-[var(--ax-muted)]">
                  {row.points} de partidos · total <b className="font-semibold text-[var(--ax-text)]">{row.points + value}</b>
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <IconButton icon={Minus} label={`Restar un punto a ${row.team.name}`} size={36} onClick={() => set(value - 1)} />
                <input
                  type="number"
                  aria-label={`Ajuste de ${row.team.name}`}
                  value={value}
                  onChange={(event) => set(Number(event.target.value))}
                  className={cx(
                    inputClass.replace('w-full', ''),
                    'h-9 w-14 shrink-0 px-1 text-center tabular-nums [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none',
                    value < 0 && 'text-[var(--ax-danger-text)]',
                    value > 0 && 'text-[var(--ax-accent-text)]'
                  )}
                />
                <IconButton icon={Plus} label={`Sumar un punto a ${row.team.name}`} size={36} onClick={() => set(value + 1)} />
              </div>
            </div>
          )
        })}
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="block">
          <FieldLabel>Motivo del ajuste</FieldLabel>
          <textarea
            autoComplete="off"
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            placeholder="Ejemplo: alineación indebida en la fecha 2"
            maxLength={200}
            rows={3}
            className={cx(inputClass, 'resize-none')}
          />
        </label>
        <label className="block">
          <FieldLabel>Contraseña de la cuenta</FieldLabel>
          <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" className={inputClass} />
        </label>
      </div>
      <div className="mt-4 flex flex-col-reverse gap-2 border-t border-[var(--ax-line)] pt-4 sm:flex-row sm:justify-end">
        <Button size="sm" variant="ghost" onClick={() => setPanel(null)}>
          Cancelar
        </Button>
        <Button size="sm" variant="primary" icon={Check} disabled={saving} onClick={() => void saveAdjustments()}>
          {saving ? 'Guardando…' : 'Guardar ajustes'}
        </Button>
      </div>
    </section>
  )
}
