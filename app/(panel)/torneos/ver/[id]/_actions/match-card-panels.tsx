import { Brain, HeartPulse, X } from 'lucide-react'
import { Button, Card, CardHeader, cx, Select } from '../../../../../../Components/mi-equipo/ui'
import { MatchEvent } from '../_lib/types'
import { createMatchCardDraftPanel, MatchCardCtx } from './match-card-draft-panel'

export function createMatchCardPanels(ctx: MatchCardCtx) {
  const {
    cardDraft,
    disciplineButtons,
    isBasketball,
    mobileTeam,
    pendingScoreAction,
    playerLabel,
    rosterOf,
    saving,
    scoreButtons,
    selectedPlayers,
    setCardDraft,
    setPendingScoreAction,
    setSelectedPlayers,
    sides,
    confirmScoreAction,
  } = ctx
  const { cardPanel } = createMatchCardDraftPanel(ctx)

  function openCard(teamId: string, type: NonNullable<typeof cardDraft>['type']) {
    setPendingScoreAction(null)
    setCardDraft({ teamId, type, playerId: selectedPlayers[teamId] || '' })
  }

  function actionCard(side: (typeof sides)[number], index: number) {
    const players = rosterOf(side.id)
    const pending = pendingScoreAction?.teamId === side.id ? pendingScoreAction : null
    const visibleOnMobile = index === 0 ? mobileTeam === 'local' : mobileTeam === 'visitor'
    return (
      <div key={side.id} className={cx(visibleOnMobile ? '' : 'hidden lg:block', 'min-w-0')}>
        <Card labelledBy={`actions-${side.id}`} className="h-full">
          <CardHeader id={`actions-${side.id}`} title={side.name} subtitle="Registrar una acción" />
          <div className="mt-4 space-y-3">
            <Select
              label="Jugador"
              value={selectedPlayers[side.id] || ''}
              onChange={(value) => setSelectedPlayers((current) => ({ ...current, [side.id]: value }))}
              placeholder="Evento del equipo"
              options={[
                { value: '', label: 'Evento del equipo' },
                ...players.map((player) => ({ value: player.player_id, label: `${player.shirt_number != null ? `#${player.shirt_number} ` : ''}${player.full_name}` })),
              ]}
            />
            <div className={cx('grid gap-2', scoreButtons.length === 3 ? 'grid-cols-3' : 'grid-cols-2')}>
              {scoreButtons.map((button, buttonIndex) => (
                <button
                  key={button.eventType}
                  type="button"
                  disabled={saving}
                  onClick={() => {
                    setCardDraft(null)
                    setPendingScoreAction({
                      teamId: side.id,
                      playerId: selectedPlayers[side.id] || null,
                      label: button.label,
                      eventType: button.eventType,
                      points: button.points,
                    })
                  }}
                  className={cx(
                    'flex min-h-14 cursor-pointer flex-col items-center justify-center rounded-[12px] px-2 py-2 text-center transition-[background-color,border-color,transform]',
                    'duration-150 active:scale-[.97] disabled:cursor-not-allowed disabled:opacity-50',
                    buttonIndex === 0
                      ? 'bg-[var(--ax-accent)] text-[var(--ax-on-accent)] hover:brightness-[1.05]'
                      : 'border border-[var(--ax-line-strong)] bg-[var(--ax-surface-raised)] text-[var(--ax-text)] hover:border-[var(--ax-accent-text)]'
                  )}
                >
                  <span className="text-[13px] font-semibold leading-4">{button.label}</span>
                  <span className="font-display text-xl leading-6">+{button.points}</span>
                </button>
              ))}
            </div>
            {pending && (
              <div
                role="group"
                aria-label="Confirmar anotación"
                className="ax-drop-in flex flex-wrap items-center gap-2 rounded-[12px] border border-[var(--ax-accent-line)] bg-[var(--ax-accent-soft)] p-2.5 pl-3"
              >
                <p className="min-w-0 flex-1 text-[13px] text-[var(--ax-text)]">
                  <span className="font-semibold">
                    {pending.label} +{pending.points}
                  </span>
                  {pending.playerId ? ` · ${playerLabel(pending.playerId)}` : ` · ${side.name}`}
                </p>
                <Button size="sm" variant="ghost" onClick={() => setPendingScoreAction(null)}>
                  Cancelar
                </Button>
                <Button size="sm" variant="primary" disabled={saving} onClick={confirmScoreAction}>
                  Confirmar
                </Button>
              </div>
            )}
            {cardDraft?.teamId === side.id ? (
              cardPanel(side.id, side.name)
            ) : isBasketball ? null : (
              <div className="grid grid-cols-2 gap-2">
                {disciplineButtons.map((button) => (
                  <button
                    key={button.type}
                    type="button"
                    disabled={saving}
                    onClick={() => openCard(side.id, button.type)}
                    className={cx(
                      'inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-[10px] border border-[var(--ax-line-strong)] px-2 text-[13px] font-semibold text-[var(--ax-text)]',
                      'transition-colors duration-150 hover:bg-[var(--ax-hover)] disabled:cursor-not-allowed disabled:opacity-50'
                    )}
                  >
                    {button.type === 'yellow_card' && <span aria-hidden="true" className="h-3.5 w-2.5 rounded-[2px] bg-[var(--ax-card-yellow)]" />}
                    {button.type === 'red_card' && <span aria-hidden="true" className="h-3.5 w-2.5 rounded-[2px] bg-[var(--ax-card-red)]" />}
                    {button.type === 'injured' && <HeartPulse size={15} aria-hidden="true" className="text-[var(--ax-danger-text)]" />}
                    {button.type === 'concussion' && <Brain size={15} aria-hidden="true" className="text-[var(--ax-text-secondary)]" />}
                    {button.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </Card>
      </div>
    )
  }

  const eventTile = (event: MatchEvent) => {
    const base = 'flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold'
    if (event.is_corrected)
      return (
        <span className={cx(base, 'bg-[var(--ax-danger-soft)] text-[var(--ax-danger-text)]')}>
          <X size={13} />
        </span>
      )
    if (event.event_type === 'yellow_card')
      return (
        <span className={cx(base, 'bg-[var(--ax-card-yellow-soft)]')}>
          <span className="h-3.5 w-2.5 rounded-[2px] bg-[var(--ax-card-yellow)]" />
        </span>
      )
    if (event.event_type === 'red_card')
      return (
        <span className={cx(base, 'bg-[var(--ax-danger-soft)]')}>
          <span className="h-3.5 w-2.5 rounded-[2px] bg-[var(--ax-card-red)]" />
        </span>
      )
    if (event.event_type === 'injured')
      return (
        <span className={cx(base, 'bg-[var(--ax-danger-soft)] text-[var(--ax-danger-text)]')}>
          <HeartPulse size={14} />
        </span>
      )
    if (event.event_type === 'concussion')
      return (
        <span className={cx(base, 'bg-[var(--ax-surface-raised)] text-[var(--ax-text-secondary)]')}>
          <Brain size={14} />
        </span>
      )
    return <span className={cx(base, 'bg-[var(--ax-accent-soft)] text-[var(--ax-accent-text)]')}>+{event.points}</span>
  }

  return {
    openCard,
    cardPanel,
    actionCard,
    eventTile,
  }
}
