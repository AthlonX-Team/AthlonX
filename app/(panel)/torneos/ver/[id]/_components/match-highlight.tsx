'use client'

import { RugbyOvertimePanel } from '../../../../../../Components/rugby-overtime-panel/rugby-overtime-panel/rugby-overtime-panel'
import { cx } from '../../../../../../Components/mi-equipo/ui'
import { createMatchStatusDerived } from '../_actions/match-derived-a'
import { createMatchStatsDerived } from '../_actions/match-derived-b'
import { createMatchBasketballActions } from '../_actions/match-basketball-actions'
import { createMatchPeriodActions } from '../_actions/match-period-actions'
import { createMatchShootoutActions } from '../_actions/match-shootout-actions'
import { createMatchEventActions } from '../_actions/match-event-actions'
import { createMatchCardPanels } from '../_actions/match-card-panels'
import { createMatchCards } from '../_actions/match-cards'
import { useMatchHighlightState } from '../_hooks/use-match-highlight-state'
import { useMatchHighlightSync } from '../_hooks/use-match-highlight-sync'
import { Match, MatchEvent, MatchEventCorrection, MatchRules, RosterEntry } from '../_lib/types'
import { MatchControls } from './match-highlight-controls'
import { MatchScoreboard } from './match-highlight-scoreboard'
import { ShootoutPanel } from './shootout-panel'

export function MatchHighlight({
  match,
  events: initialEvents = [],
  corrections = [],
  rosters = [],
  canManage = false,
  rules = null,
}: {
  match: Match
  events?: MatchEvent[]
  corrections?: MatchEventCorrection[]
  rosters?: RosterEntry[]
  canManage?: boolean
  rules?: MatchRules | null
}) {
  const estado = useMatchHighlightState({ match, initialEvents, corrections, rosters, canManage, rules })
  useMatchHighlightSync(estado)

  const r0 = createMatchStatusDerived({ ...estado })
  const r1 = createMatchStatsDerived({ ...estado, ...r0 })
  const r2 = createMatchBasketballActions({ ...estado, ...r0, ...r1 })
  const r3 = createMatchPeriodActions({ ...estado, ...r0, ...r1, ...r2 })
  const r4 = createMatchShootoutActions({ ...estado, ...r0, ...r1, ...r2, ...r3 })
  const r5 = createMatchEventActions({ ...estado, ...r0, ...r1, ...r2, ...r3, ...r4 })
  const r6 = createMatchCardPanels({ ...estado, ...r0, ...r1, ...r2, ...r3, ...r4, ...r5 })
  const todo = { ...estado, ...r0, ...r1, ...r2, ...r3, ...r4, ...r5, ...r6 }
  const { actionCard, canRecord, live, sides, inShootout, isFootballKnockout, showShootout, shootoutKicks, recordShootoutKick, saving, mobileTeam, setMobileTeam, events, setOvertimeFinished } = todo

  const { timelineCard, statsCard } = createMatchCards({ ...todo, match, rosters, canManage, rules, initialEvents })
  const shouldShowOvertimePanel =
    match.match_phase === 'overtime' ||
    match.match_phase === 'overtime_finished' ||
    (match.status === 'finished' && match.local_score === match.visitor_score && (!match.match_phase || match.match_phase === 'regular'))
  const localTeam = { id: match.local_team_id || '', name: match.local_team_name || 'Equipo Local' }
  const visitorTeam = { id: match.visitor_team_id || '', name: match.visitor_team_name || 'Equipo Visitante' }

  return (
    <article aria-label={`${match.local_team_name} contra ${match.visitor_team_name}`} className="ax-v2 space-y-5">
      <section className={cx('rounded-2xl border bg-[var(--ax-surface)] p-4 sm:rounded-[20px] sm:p-7', live ? 'border-[var(--ax-accent-line)]' : 'border-[var(--ax-line)]')}>
        <MatchScoreboard vm={todo} match={match} />
        <MatchControls vm={todo} match={match} canManage={canManage} />
      </section>

      {isFootballKnockout && showShootout && inShootout && (
        <ShootoutPanel
          localTeamId={match.local_team_id}
          localTeamName={match.local_team_name}
          visitorTeamId={match.visitor_team_id}
          visitorTeamName={match.visitor_team_name}
          kicks={shootoutKicks}
          canManage={canManage}
          saving={saving}
          onRecord={recordShootoutKick}
        />
      )}

      {shouldShowOvertimePanel && canManage && (
        <RugbyOvertimePanel
          match={match}
          localTeam={localTeam}
          visitorTeam={visitorTeam}
          onOvertimeStarted={async () => {
            window.dispatchEvent(new CustomEvent('athlonx-tournament-updated'))
            window.dispatchEvent(new CustomEvent('athlonx-tournament-updated'))
          }}
          onOvertimeFinished={async () => {
            setOvertimeFinished(true)
            window.dispatchEvent(new CustomEvent('athlonx-tournament-updated'))
            window.dispatchEvent(new CustomEvent('athlonx-tournament-updated'))
          }}
        />
      )}

      {canRecord ? (
        <>
          <div className="flex gap-2 lg:hidden" role="group" aria-label="Equipo">
            {sides.map((side, index) => {
              const selected = (index === 0 ? 'local' : 'visitor') === mobileTeam
              return (
                <button
                  key={side.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setMobileTeam(index === 0 ? 'local' : 'visitor')}
                  className={cx(
                    'h-10 min-w-0 flex-1 cursor-pointer truncate rounded-full px-3 text-[13px] font-semibold',
                    selected ? 'bg-[var(--ax-accent)] text-[var(--ax-on-accent)]' : 'border border-[var(--ax-line-strong)] text-[var(--ax-text-secondary)]'
                  )}
                >
                  {side.name}
                </button>
              )
            })}
          </div>
          <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,340px)_minmax(0,1fr)]">
            {actionCard(sides[0], 0)}
            <div className="order-last space-y-5 lg:order-none">{timelineCard}</div>
            {actionCard(sides[1], 1)}
          </div>
          {statsCard}
        </>
      ) : match.status === 'scheduled' && !events.length ? (
        // Antes del partido no hay cronología ni estadísticas que mostrar.
        null
      ) : (
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,380px)]">
          {timelineCard}
          {statsCard}
        </div>
      )}
    </article>
  )
}
