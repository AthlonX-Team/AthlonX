import { Brain, HeartPulse, X } from 'lucide-react';
import { Button, buttonClass, Card, CardHeader, cx, FieldLabel, Select } from '../../../../../../Components/mi-equipo/ui';
import { footballNextYellowIsRed } from '../../../../../../lib/football';
import { formatSeconds } from '../_components/match-row';
import { MatchEvent } from '../_lib/types';
import type { useMatchHighlightState } from '../_hooks/use-match-highlight-state';
import type { createMatchStatusDerived } from './match-derived-a';
import type { createMatchStatsDerived } from './match-derived-b';
import type { createMatchBasketballActions } from './match-basketball-actions';
import type { createMatchPeriodActions } from './match-period-actions';
import type { createMatchShootoutActions } from './match-shootout-actions';
import type { createMatchEventActions } from './match-event-actions';

export function createMatchCardPanels(ctx: ReturnType<typeof useMatchHighlightState> & ReturnType<typeof createMatchStatusDerived> & ReturnType<typeof createMatchStatsDerived> & ReturnType<typeof createMatchBasketballActions> & ReturnType<typeof createMatchPeriodActions> & ReturnType<typeof createMatchShootoutActions> & ReturnType<typeof createMatchEventActions>) {
  const { activeEvents, activeSinBins, cardDraft, confirmCard, confirmScoreAction, disciplineButtons, isBasketball, isFootball, isRugby, isSentOff, minuteOf, mobileTeam, pendingScoreAction, periodLabel, playerLabel, points, rosterOf, saving, scoreButtons, seconds, selectedPlayers, setCardDraft, setPendingScoreAction, setSelectedPlayers, sides, sinBinSeconds, yellowCount, match } = ctx

  function openCard(teamId: string, type: NonNullable<typeof cardDraft>['type']) {
    setPendingScoreAction(null)
    setCardDraft({ teamId, type, playerId: selectedPlayers[teamId] || '' })
  }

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
        : secondYellow ? 'Es su segunda amarilla: también se registra la roja y queda expulsado.' : 'Si recibe una segunda amarilla, queda expulsado.'
      : red
        ? 'Expulsión definitiva: no puede volver a este partido.'
        : cardDraft.type === 'concussion'
          ? 'Sale del campo para la evaluación médica (HIA) y queda registrado en su ficha.'
          : 'Queda registrado en la ficha del jugador.'
    return <div role="group" aria-label={`${title} para ${teamName}`} className={cx(
      'ax-drop-in space-y-3 rounded-[14px] border p-3.5',
      yellow ? 'border-[var(--ax-card-yellow-line)] bg-[var(--ax-card-yellow-soft)]' : red ? 'border-[var(--ax-danger-line)] bg-[var(--ax-danger-soft)]' : 'border-[var(--ax-line-strong)] bg-[var(--ax-surface-sunken)]',
    )}>
      <div className="flex items-start gap-2.5">
        {yellow || red
          ? <span aria-hidden="true" className={cx('mt-0.5 h-[18px] w-[13px] shrink-0 rounded-[3px] shadow-sm', yellow ? 'bg-[var(--ax-card-yellow)]' : 'bg-[var(--ax-card-red)]')} />
          : cardDraft.type === 'injured' ? <HeartPulse size={18} aria-hidden="true" className="mt-0.5 shrink-0 text-[var(--ax-danger-text)]" /> : <Brain size={18} aria-hidden="true" className="mt-0.5 shrink-0 text-[var(--ax-text-secondary)]" />}
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-[var(--ax-text)]">{title}</p>
          <p className="text-xs text-[var(--ax-muted)]">Minuto {minuteOf(seconds)} · {periodLabel}</p>
        </div>
        <button type="button" onClick={() => setCardDraft(null)} aria-label="Cerrar" className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[var(--ax-muted)] hover:bg-[var(--ax-hover)] hover:text-[var(--ax-text)]"><X size={15} /></button>
      </div>
      <div>
        <FieldLabel>¿A qué jugador?</FieldLabel>
        {players.length ? <div role="radiogroup" aria-label="Jugador" className="grid max-h-60 gap-1.5 overflow-y-auto">
          {players.map((player) => {
            const out = isSentOff(player.player_id)
            const yellows = yellowCount(player.player_id)
            const binned = activeSinBins.find((bin) => bin.player_id === player.player_id)
            const selected = chosen === player.player_id
            return <button key={player.player_id} type="button" role="radio" aria-checked={selected} disabled={out && (yellow || red)} onClick={() => setCardDraft({ ...cardDraft, playerId: player.player_id })} className={cx(
              'flex min-h-11 cursor-pointer items-center gap-2.5 rounded-[10px] border px-2.5 py-1.5 text-left transition-[background-color,border-color] duration-150 disabled:cursor-not-allowed disabled:opacity-45',
              selected ? 'border-[var(--ax-text)] bg-[var(--ax-surface)]' : 'border-transparent bg-[var(--ax-surface)]/60 hover:border-[var(--ax-line-strong)]',
            )}>
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--ax-surface-raised)] text-xs font-bold tabular-nums text-[var(--ax-text)]">{player.shirt_number ?? '–'}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] font-semibold text-[var(--ax-text)]">{player.full_name}</span>
                {(out || yellows > 0 || binned) && <span className="block truncate text-[11px] text-[var(--ax-muted)]">{out ? 'Expulsado' : binned ? `Fuera · vuelve en ${formatSeconds(binned.remaining)}` : `${yellows} amarilla${yellows === 1 ? '' : 's'}`}</span>}
              </span>
              {yellows > 0 && !out && <span aria-hidden="true" className="h-3.5 w-2.5 shrink-0 rounded-[2px] bg-[var(--ax-card-yellow)]" />}
              {out && <span aria-hidden="true" className="h-3.5 w-2.5 shrink-0 rounded-[2px] bg-[var(--ax-card-red)]" />}
            </button>
          })}
        </div> : <p className="rounded-[10px] bg-[var(--ax-surface)] px-3 py-2.5 text-[13px] text-[var(--ax-muted)]">La plantilla no tiene jugadores. Se registra para el equipo.</p>}
      </div>
      <p className={cx('text-xs leading-[18px]', secondYellow ? 'font-semibold text-[var(--ax-danger-text)]' : 'text-[var(--ax-text-secondary)]')}>{note}</p>
      <div className="flex justify-end gap-2">
        <Button size="sm" variant="ghost" onClick={() => setCardDraft(null)}>Cancelar</Button>
        <button type="button" disabled={saving || (players.length > 0 && !chosen)} onClick={() => void confirmCard()} className={cx(
          buttonClass('primary', 'sm'),
          yellow && 'bg-[var(--ax-card-yellow)] text-[#1b1400]',
          red && 'bg-[var(--ax-card-red)] text-white',
        )}>{saving ? 'Guardando…' : confirmLabel}</button>
      </div>
    </div>
  }

  function actionCard(side: (typeof sides)[number], index: number) {
    const players = rosterOf(side.id)
    const pending = pendingScoreAction?.teamId === side.id ? pendingScoreAction : null
    return <div key={side.id} className={cx(index === 0 ? (mobileTeam === 'local' ? '' : 'hidden lg:block') : (mobileTeam === 'visitor' ? '' : 'hidden lg:block'), 'min-w-0')}>
      <Card labelledBy={`actions-${side.id}`} className="h-full">
        <CardHeader id={`actions-${side.id}`} title={side.name} subtitle="Registrar una acción" />
        <div className="mt-4 space-y-3">
          <Select label="Jugador" value={selectedPlayers[side.id] || ''} onChange={(value) => setSelectedPlayers((current) => ({ ...current, [side.id]: value }))} placeholder="Evento del equipo" options={[{ value: '', label: 'Evento del equipo' }, ...players.map((player) => ({ value: player.player_id, label: `${player.shirt_number != null ? `#${player.shirt_number} ` : ''}${player.full_name}` }))]} />
          <div className={cx('grid gap-2', scoreButtons.length === 3 ? 'grid-cols-3' : 'grid-cols-2')}>
            {scoreButtons.map((button, buttonIndex) => <button key={button.eventType} type="button" disabled={saving} onClick={() => { setCardDraft(null); setPendingScoreAction({ teamId: side.id, playerId: selectedPlayers[side.id] || null, label: button.label, eventType: button.eventType, points: button.points }) }} className={cx(
              'flex min-h-14 cursor-pointer flex-col items-center justify-center rounded-[12px] px-2 py-2 text-center transition-[background-color,border-color,transform] duration-150 active:scale-[.97] disabled:cursor-not-allowed disabled:opacity-50',
              buttonIndex === 0 ? 'bg-[var(--ax-accent)] text-[var(--ax-on-accent)] hover:brightness-[1.05]' : 'border border-[var(--ax-line-strong)] bg-[var(--ax-surface-raised)] text-[var(--ax-text)] hover:border-[var(--ax-accent-text)]',
            )}>
              <span className="text-[13px] font-semibold leading-4">{button.label}</span>
              <span className="font-display text-xl leading-6">+{button.points}</span>
            </button>)}
          </div>
          {pending && <div role="group" aria-label="Confirmar anotación" className="ax-drop-in flex flex-wrap items-center gap-2 rounded-[12px] border border-[var(--ax-accent-line)] bg-[var(--ax-accent-soft)] p-2.5 pl-3">
            <p className="min-w-0 flex-1 text-[13px] text-[var(--ax-text)]"><span className="font-semibold">{pending.label} +{pending.points}</span>{pending.playerId ? ` · ${playerLabel(pending.playerId)}` : ` · ${side.name}`}</p>
            <Button size="sm" variant="ghost" onClick={() => setPendingScoreAction(null)}>Cancelar</Button>
            <Button size="sm" variant="primary" disabled={saving} onClick={confirmScoreAction}>Confirmar</Button>
          </div>}
          {cardDraft?.teamId === side.id ? cardPanel(side.id, side.name) : isBasketball ? null : <div className="grid grid-cols-2 gap-2">
            {disciplineButtons.map((button) => <button key={button.type} type="button" disabled={saving} onClick={() => openCard(side.id, button.type)} className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-[10px] border border-[var(--ax-line-strong)] px-2 text-[13px] font-semibold text-[var(--ax-text)] transition-colors duration-150 hover:bg-[var(--ax-hover)] disabled:cursor-not-allowed disabled:opacity-50">
              {button.type === 'yellow_card' && <span aria-hidden="true" className="h-3.5 w-2.5 rounded-[2px] bg-[var(--ax-card-yellow)]" />}
              {button.type === 'red_card' && <span aria-hidden="true" className="h-3.5 w-2.5 rounded-[2px] bg-[var(--ax-card-red)]" />}
              {button.type === 'injured' && <HeartPulse size={15} aria-hidden="true" className="text-[var(--ax-danger-text)]" />}
              {button.type === 'concussion' && <Brain size={15} aria-hidden="true" className="text-[var(--ax-text-secondary)]" />}
              {button.label}
            </button>)}
          </div>}
        </div>
      </Card>
    </div>
  }

  const eventTile = (event: MatchEvent) => {
    const base = 'flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold'
    if (event.is_corrected) return <span className={cx(base, 'bg-[var(--ax-danger-soft)] text-[var(--ax-danger-text)]')}><X size={13} /></span>
    if (event.event_type === 'yellow_card') return <span className={cx(base, 'bg-[var(--ax-card-yellow-soft)]')}><span className="h-3.5 w-2.5 rounded-[2px] bg-[var(--ax-card-yellow)]" /></span>
    if (event.event_type === 'red_card') return <span className={cx(base, 'bg-[var(--ax-danger-soft)]')}><span className="h-3.5 w-2.5 rounded-[2px] bg-[var(--ax-card-red)]" /></span>
    if (event.event_type === 'injured') return <span className={cx(base, 'bg-[var(--ax-danger-soft)] text-[var(--ax-danger-text)]')}><HeartPulse size={14} /></span>
    if (event.event_type === 'concussion') return <span className={cx(base, 'bg-[var(--ax-surface-raised)] text-[var(--ax-text-secondary)]')}><Brain size={14} /></span>
    return <span className={cx(base, 'bg-[var(--ax-accent-soft)] text-[var(--ax-accent-text)]')}>+{event.points}</span>
  }

  return {
    openCard,
    cardPanel,
    actionCard,
    eventTile,
  }
}
