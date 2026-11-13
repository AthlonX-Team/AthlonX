import { Badge, Button, Card, CardHeader, cx, inputClass, initialsOf } from '../../../../../../Components/mi-equipo/ui'
import { formatSeconds } from '../_components/match-row'
import type { useMatchHighlightState } from '../_hooks/use-match-highlight-state'
import type { createMatchStatusDerived } from './match-derived-a'
import type { createMatchStatsDerived } from './match-derived-b'
import type { createMatchEventActions } from './match-event-actions'
import type { createMatchCardPanels } from './match-card-panels'
import type { Match, MatchRules, RosterEntry } from '../_lib/types'
import type { MatchEvent } from '../_lib/types'

// Tarjetas de la cronología y de estadísticas del partido destacado.
export function createMatchCards(
  ctx: ReturnType<typeof useMatchHighlightState> &
    ReturnType<typeof createMatchStatusDerived> &
    ReturnType<typeof createMatchStatsDerived> &
    ReturnType<typeof createMatchEventActions> &
    ReturnType<typeof createMatchCardPanels> & { match: Match; rosters: RosterEntry[]; canManage: boolean; rules: MatchRules | null; initialEvents: MatchEvent[] }
) {
  const {
    activeEvents,
    canManage,
    correctScoringEvent,
    correctionEvent,
    correctionReason,
    count,
    eventTile,
    getEventTeamName,
    getEventTypeLabel,
    isScoringEvent,
    match,
    minuteOf,
    playerById,
    saving,
    setCorrectionEvent,
    setCorrectionReason,
    statRows,
    status,
    timeline,
  } = ctx
  const eventName = (eventType: string) =>
    (({ yellow_card: 'Amarilla', red_card: 'Roja', injured: 'Lesión', concussion: 'Conmoción' }) as Record<string, string>)[eventType] || getEventTypeLabel(eventType)

  const timelineCard = (
    <Card labelledBy={`timeline-${match.id}`} className="min-w-0">
      <CardHeader
        id={`timeline-${match.id}`}
        title="Cronología"
        subtitle={canManage ? 'Toca Anular en una anotación para corregirla con motivo.' : `${activeEvents.length} evento${activeEvents.length === 1 ? '' : 's'}`}
      />
      {timeline.length ? (
        <ul className="mt-3 divide-y divide-[var(--ax-line)]">
          {timeline.map(({ event, score }) => {
            const scoring = isScoringEvent(event.event_type)
            const correcting = correctionEvent?.id === event.id
            return (
              <li key={event.id || `${event.event_type}-${event.match_second}`} className="py-2.5">
                <div className="flex items-center gap-3">
                  <span className="w-8 shrink-0 text-[13px] font-semibold tabular-nums text-[var(--ax-muted)]">{minuteOf(event.match_second)}</span>
                  {eventTile(event)}
                  <div className="min-w-0 flex-1">
                    <p className={cx('truncate text-[13px] font-semibold', event.is_corrected ? 'text-[var(--ax-muted)] line-through' : 'text-[var(--ax-text)]')}>
                      {eventName(event.event_type)}
                      {event.player_id ? ` · ${playerById(event.player_id)?.full_name || 'Jugador'}` : ''}
                    </p>
                    <p className="truncate text-xs text-[var(--ax-muted)]">
                      {event.is_corrected
                        ? `Anulado${event.correction_reason ? ` · ${event.correction_reason}` : ''}`
                        : `${event.team_id ? getEventTeamName(event.team_id) : ''}${scoring ? ` · ${score}` : ''}`}
                    </p>
                  </div>
                  {canManage && scoring && !event.is_corrected && event.id && (
                    <button
                      type="button"
                      onClick={() => {
                        setCorrectionEvent(correcting ? null : event)
                        setCorrectionReason('')
                      }}
                      className="shrink-0 cursor-pointer rounded-lg px-2 py-1 text-xs font-semibold text-[var(--ax-danger-text)] hover:bg-[var(--ax-danger-soft)]"
                    >
                      {correcting ? 'Cerrar' : 'Anular'}
                    </button>
                  )}
                </div>
                {correcting && (
                  <form
                    onSubmit={(formEvent) => {
                      formEvent.preventDefault()
                      void correctScoringEvent()
                    }}
                    className="ax-drop-in mt-2.5 flex flex-col gap-2 rounded-[12px] border border-[var(--ax-danger-line)] bg-[var(--ax-danger-soft)] p-2.5 sm:flex-row"
                  >
                    <label className="min-w-0 flex-1">
                      <span className="sr-only">Motivo de la anulación</span>
                      <input
                        autoFocus
                        value={correctionReason}
                        onChange={(changeEvent) => setCorrectionReason(changeEvent.target.value)}
                        placeholder="Motivo: pase adelantado, error de registro…"
                        className={inputClass}
                      />
                    </label>
                    <Button type="submit" size="md" variant="danger" disabled={saving || !correctionReason.trim()}>
                      Anular {getEventTypeLabel(event.event_type).toLowerCase()}
                    </Button>
                  </form>
                )}
              </li>
            )
          })}
        </ul>
      ) : (
        <p className="mt-4 rounded-[12px] bg-[var(--ax-surface-sunken)] px-4 py-6 text-center text-[13px] text-[var(--ax-muted)]">
          {match.status === 'scheduled' ? 'El partido todavía no empieza.' : 'Aún no hay acciones registradas.'}
        </p>
      )}
    </Card>
  )

  const statsCard = (
    <Card labelledBy={`stats-${match.id}`}>
      <CardHeader id={`stats-${match.id}`} title="Estadísticas" />
      <table className="mt-3 w-full text-sm">
        <thead>
          <tr className="text-xs text-[var(--ax-muted)]">
            <th className="w-1/3 py-2 text-left font-semibold">{match.local_team_name}</th>
            <th className="py-2 font-medium" />
            <th className="w-1/3 py-2 text-right font-semibold">{match.visitor_team_name}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--ax-line)]">
          {statRows.map((row) => (
            <tr key={row.type}>
              <td className="py-2.5 font-display text-xl tabular-nums text-[var(--ax-text)]">{count(match.local_team_id, row.type)}</td>
              <td className="py-2.5 text-center text-[13px] text-[var(--ax-muted)]">{row.label}</td>
              <td className="py-2.5 text-right font-display text-xl tabular-nums text-[var(--ax-text)]">{count(match.visitor_team_id, row.type)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  )

  return { eventName, timelineCard, statsCard }
}
