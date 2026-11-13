import { Brain, HeartPulse, X } from 'lucide-react'
import { Button, buttonClass, cx, FieldLabel } from '../../../../../../Components/mi-equipo/ui'
import { footballNextYellowIsRed } from '../../../../../../lib/football'
import { formatSeconds } from '../_components/match-row'
import type { useMatchHighlightState } from '../_hooks/use-match-highlight-state'
import type { createMatchStatusDerived } from './match-derived-a'
import type { createMatchStatsDerived } from './match-derived-b'
import type { createMatchBasketballActions } from './match-basketball-actions'
import type { createMatchPeriodActions } from './match-period-actions'
import type { createMatchShootoutActions } from './match-shootout-actions'
import type { createMatchEventActions } from './match-event-actions'

export type MatchCardCtx = ReturnType<typeof useMatchHighlightState> &
  ReturnType<typeof createMatchStatusDerived> &
  ReturnType<typeof createMatchStatsDerived> &
  ReturnType<typeof createMatchBasketballActions> &
  ReturnType<typeof createMatchPeriodActions> &
  ReturnType<typeof createMatchShootoutActions> &
  ReturnType<typeof createMatchEventActions>

// Panel de tarjetas y lesiones: se elige el jugador y se confirma el registro del evento.
export function createMatchCardDraftPanel(ctx: MatchCardCtx) {
  const { activeEvents, activeSinBins, cardDraft, confirmCard, isFootball, isRugby, isSentOff, minuteOf, periodLabel, rosterOf, saving, seconds, setCardDraft, sinBinSeconds, yellowCount } = ctx

  function cardPanel(teamId: string, teamName: string) {
    if (!cardDraft || cardDraft.teamId !== teamId) return null
    const yellow = cardDraft.type === 'yellow_card'
    const red = cardDraft.type === 'red_card'
    const players = rosterOf(teamId)
    const chosen = cardDraft.playerId
    const secondYellow = yellow && isFootball && chosen ? footballNextYellowIsRed(activeEvents, chosen) : false
    const title = yellow ? 'Tarjeta amarilla' : red ? 'Tarjeta roja' : cardDraft.type === 'injured' ? 'Jugador lesionado' : 'Conmoción cerebral'
    const confirmLabel = yellow ? (secondYellow ? 'Mostrar amarilla y roja' : 'Mostrar amarilla') : red ? 'Mostrar roja' : 'Registrar'
    const note = yellow
      ? isRugby
        ? `Expulsión temporal de ${sinBinSeconds / 60} minutos. ${teamName} juega con uno menos hasta que vuelva.`
        : secondYellow
          ? 'Es su segunda amarilla: también se registra la roja y queda expulsado.'
          : 'Si recibe una segunda amarilla, queda expulsado.'
      : red
        ? 'Expulsión definitiva: no puede volver a este partido.'
        : cardDraft.type === 'concussion'
          ? 'Sale del campo para la evaluación médica (HIA) y queda registrado en su ficha.'
          : 'Queda registrado en la ficha del jugador.'

    return (
      <div
        role="group"
        aria-label={`${title} para ${teamName}`}
        className={cx(
          'ax-drop-in space-y-3 rounded-[14px] border p-3.5',
          yellow
            ? 'border-[var(--ax-card-yellow-line)] bg-[var(--ax-card-yellow-soft)]'
            : red
              ? 'border-[var(--ax-danger-line)] bg-[var(--ax-danger-soft)]'
              : 'border-[var(--ax-line-strong)] bg-[var(--ax-surface-sunken)]'
        )}
      >
        <div className="flex items-start gap-2.5">
          {yellow || red ? (
            <span
              aria-hidden="true"
              className={cx('mt-0.5 h-[18px] w-[13px] shrink-0 rounded-[3px] shadow-sm', yellow ? 'bg-[var(--ax-card-yellow)]' : 'bg-[var(--ax-card-red)]')}
            />
          ) : cardDraft.type === 'injured' ? (
            <HeartPulse size={18} aria-hidden="true" className="mt-0.5 shrink-0 text-[var(--ax-danger-text)]" />
          ) : (
            <Brain size={18} aria-hidden="true" className="mt-0.5 shrink-0 text-[var(--ax-text-secondary)]" />
          )}
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-[var(--ax-text)]">{title}</p>
            <p className="text-xs text-[var(--ax-muted)]">
              Minuto {minuteOf(seconds)} · {periodLabel}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCardDraft(null)}
            aria-label="Cerrar"
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[var(--ax-muted)] hover:bg-[var(--ax-hover)] hover:text-[var(--ax-text)]"
          >
            <X size={15} />
          </button>
        </div>
        <div>
          <FieldLabel>¿A qué jugador?</FieldLabel>
          {players.length ? (
            <div role="radiogroup" aria-label="Jugador" className="grid max-h-60 gap-1.5 overflow-y-auto">
              {players.map((player) => {
                const out = isSentOff(player.player_id)
                const yellows = yellowCount(player.player_id)
                const binned = activeSinBins.find((bin) => bin.player_id === player.player_id)
                const selected = chosen === player.player_id
                return (
                  <button
                    key={player.player_id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    disabled={out && (yellow || red)}
                    onClick={() => setCardDraft({ ...cardDraft, playerId: player.player_id })}
                    className={cx(
                      'flex min-h-11 cursor-pointer items-center gap-2.5 rounded-[10px] border px-2.5 py-1.5 text-left transition-[background-color,border-color]',
                      'duration-150 disabled:cursor-not-allowed disabled:opacity-45',
                      selected ? 'border-[var(--ax-text)] bg-[var(--ax-surface)]' : 'border-transparent bg-[var(--ax-surface)]/60 hover:border-[var(--ax-line-strong)]'
                    )}
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--ax-surface-raised)] text-xs font-bold tabular-nums text-[var(--ax-text)]">
                      {player.shirt_number ?? '–'}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-semibold text-[var(--ax-text)]">{player.full_name}</span>
                      {(out || yellows > 0 || binned) && (
                        <span className="block truncate text-[11px] text-[var(--ax-muted)]">
                          {out
                            ? 'Expulsado'
                            : binned
                              ? `Fuera · vuelve en ${formatSeconds(binned.remaining)}`
                              : `${yellows} amarilla${yellows === 1 ? '' : 's'}`}
                        </span>
                      )}
                    </span>
                    {yellows > 0 && !out && <span aria-hidden="true" className="h-3.5 w-2.5 shrink-0 rounded-[2px] bg-[var(--ax-card-yellow)]" />}
                    {out && <span aria-hidden="true" className="h-3.5 w-2.5 shrink-0 rounded-[2px] bg-[var(--ax-card-red)]" />}
                  </button>
                )
              })}
            </div>
          ) : (
            <p className="rounded-[10px] bg-[var(--ax-surface)] px-3 py-2.5 text-[13px] text-[var(--ax-muted)]">
              La plantilla no tiene jugadores. Se registra para el equipo.
            </p>
          )}
        </div>
        <p className={cx('text-xs leading-[18px]', secondYellow ? 'font-semibold text-[var(--ax-danger-text)]' : 'text-[var(--ax-text-secondary)]')}>{note}</p>
        <div className="flex justify-end gap-2">
          <Button size="sm" variant="ghost" onClick={() => setCardDraft(null)}>
            Cancelar
          </Button>
          <button
            type="button"
            disabled={saving || (players.length > 0 && !chosen)}
            onClick={() => void confirmCard()}
            className={cx(buttonClass('primary', 'sm'), yellow && 'bg-[var(--ax-card-yellow)] text-[#1b1400]', red && 'bg-[var(--ax-card-red)] text-white')}
          >
            {saving ? 'Guardando…' : confirmLabel}
          </button>
        </div>
      </div>
    )
  }

  return { cardPanel }
}
