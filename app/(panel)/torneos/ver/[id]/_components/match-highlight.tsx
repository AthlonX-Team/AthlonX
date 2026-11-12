'use client'

import { Check, CircleAlert, Clock3, Pencil, Play, X } from 'lucide-react';
import { RugbyOvertimePanel } from '../../../../../../Components/rugby-overtime-panel';
import { EarlyFinishNotice, PhaseBar } from '../../../../../../Components/match-clock-ui';
import { Badge, Button, Card, initialsOf, CardHeader, cx, FieldLabel, inputClass, Notice } from '../../../../../../Components/mi-equipo/ui';
import { formatSeconds } from './match-row';
import { ShootoutPanel } from './shootout-panel';
import { Match, MatchEvent, MatchEventCorrection, MatchRules, RosterEntry } from '../_lib/types';
import { createMatchStatusDerived } from '../_actions/match-derived-a';
import { createMatchStatsDerived } from '../_actions/match-derived-b';
import { createMatchBasketballActions } from '../_actions/match-basketball-actions';
import { createMatchPeriodActions } from '../_actions/match-period-actions';
import { createMatchShootoutActions } from '../_actions/match-shootout-actions';
import { createMatchEventActions } from '../_actions/match-event-actions';
import { createMatchCardPanels } from '../_actions/match-card-panels';
import { useMatchHighlightState } from '../_hooks/use-match-highlight-state';


export function MatchHighlight({ match, events: initialEvents = [], corrections = [], rosters = [], canManage = false, rules = null }: { match: Match; events?: MatchEvent[]; corrections?: MatchEventCorrection[]; rosters?: RosterEntry[]; canManage?: boolean; rules?: MatchRules | null }) {
  const estado = useMatchHighlightState({ match, initialEvents, corrections, rosters, canManage, rules })
  const { seconds, setSeconds, loadedRules, setLoadedRules, isFootball, setIsFootball, isFootball8, setIsFootball8, disciplineCode, setDisciplineCode, basketballTimes, setBasketballTimes, isBasketball, competitionTimes, setCompetitionTimes, matchPhase, setMatchPhase, shootoutScore, setShootoutScore, shootoutKicks, setShootoutKicks, showShootout, setShowShootout, isRugbyDiscipline, regularPeriodLimit, extraPeriodLimit, periodLimit, saving, setSaving, breakElapsedSeconds, setBreakElapsedSeconds, events, setEvents, eventCorrections, setEventCorrections, pendingScoreAction, setPendingScoreAction, correctionEvent, setCorrectionEvent, correctionReason, setCorrectionReason, correctionMode, setCorrectionMode, modalityCode, setModalityCode, actionError, setActionError, confirmEarlyFinish, setConfirmEarlyFinish, selectedPlayers, setSelectedPlayers, mobileTeam, setMobileTeam, shootoutDraft, setShootoutDraft, cardDraft, setCardDraft, overtimeFinished, setOvertimeFinished, scoringEventTypes, isScoringEvent, getEventTypeLabel, secondsRef, halftimeSeconds, clockPhases, isHalftime } = estado

  const r0 = createMatchStatusDerived({ ...estado })
  const r1 = createMatchStatsDerived({ ...estado, ...r0 })
  const r2 = createMatchBasketballActions({ ...estado, ...r0, ...r1 })
  const r3 = createMatchPeriodActions({ ...estado, ...r0, ...r1, ...r2 })
  const r4 = createMatchShootoutActions({ ...estado, ...r0, ...r1, ...r2, ...r3 })
  const r5 = createMatchEventActions({ ...estado, ...r0, ...r1, ...r2, ...r3, ...r4 })
  const r6 = createMatchCardPanels({ ...estado, ...r0, ...r1, ...r2, ...r3, ...r4, ...r5 })
  const todo = { ...estado, ...r0, ...r1, ...r2, ...r3, ...r4, ...r5, ...r6 }
  const { actionCard, activeEvents, activeSinBins, basketballAction, canRecord, changeStatus, clockLabel, correctScoringEvent, count, eventTile, getEventTeamName, inShootout, live, localScore, minuteOf, periodActionText, playerById, playerLabel, recordShootoutKick, registerShootout, sides, statRows, status, steps, stoppageSeconds, stoppageTimer, timeline, transitionPeriod, visitorScore } = todo

  const eventName = (eventType: string) => ({ yellow_card: 'Amarilla', red_card: 'Roja', injured: 'Lesión', concussion: 'Conmoción' } as Record<string, string>)[eventType] || getEventTypeLabel(eventType)

  const timelineCard = <Card labelledBy={`timeline-${match.id}`} className="min-w-0">
    <CardHeader id={`timeline-${match.id}`} title="Cronología" subtitle={canManage ? 'Toca Anular en una anotación para corregirla con motivo.' : `${activeEvents.length} evento${activeEvents.length === 1 ? '' : 's'}`} />
    {timeline.length ? <ul className="mt-3 divide-y divide-[var(--ax-line)]">
      {timeline.map(({ event, score }) => {
        const scoring = isScoringEvent(event.event_type)
        const correcting = correctionEvent?.id === event.id
        return <li key={event.id || `${event.event_type}-${event.match_second}`} className="py-2.5">
          <div className="flex items-center gap-3">
            <span className="w-8 shrink-0 text-[13px] font-semibold tabular-nums text-[var(--ax-muted)]">{minuteOf(event.match_second)}</span>
            {eventTile(event)}
            <div className="min-w-0 flex-1">
              <p className={cx('truncate text-[13px] font-semibold', event.is_corrected ? 'text-[var(--ax-muted)] line-through' : 'text-[var(--ax-text)]')}>{eventName(event.event_type)}{event.player_id ? ` · ${playerById(event.player_id)?.full_name || 'Jugador'}` : ''}</p>
              <p className="truncate text-xs text-[var(--ax-muted)]">{event.is_corrected ? `Anulado${event.correction_reason ? ` · ${event.correction_reason}` : ''}` : `${event.team_id ? getEventTeamName(event.team_id) : ''}${scoring ? ` · ${score}` : ''}`}</p>
            </div>
            {canManage && scoring && !event.is_corrected && event.id && <button type="button" onClick={() => { setCorrectionEvent(correcting ? null : event); setCorrectionReason('') }} className="shrink-0 cursor-pointer rounded-lg px-2 py-1 text-xs font-semibold text-[var(--ax-danger-text)] hover:bg-[var(--ax-danger-soft)]">{correcting ? 'Cerrar' : 'Anular'}</button>}
          </div>
          {correcting && <form onSubmit={(formEvent) => { formEvent.preventDefault(); void correctScoringEvent() }} className="ax-drop-in mt-2.5 flex flex-col gap-2 rounded-[12px] border border-[var(--ax-danger-line)] bg-[var(--ax-danger-soft)] p-2.5 sm:flex-row">
            <label className="min-w-0 flex-1"><span className="sr-only">Motivo de la anulación</span><input autoFocus value={correctionReason} onChange={(changeEvent) => setCorrectionReason(changeEvent.target.value)} placeholder="Motivo: pase adelantado, error de registro…" className={inputClass} /></label>
            <Button type="submit" size="md" variant="danger" disabled={saving || !correctionReason.trim()}>Anular {getEventTypeLabel(event.event_type).toLowerCase()}</Button>
          </form>}
        </li>
      })}
    </ul> : <p className="mt-4 rounded-[12px] bg-[var(--ax-surface-sunken)] px-4 py-6 text-center text-[13px] text-[var(--ax-muted)]">{match.status === 'scheduled' ? 'El partido todavía no empieza.' : 'Aún no hay acciones registradas.'}</p>}
  </Card>

  const statsCard = <Card labelledBy={`stats-${match.id}`}>
    <CardHeader id={`stats-${match.id}`} title="Estadísticas" />
    <table className="mt-3 w-full text-sm">
      <thead><tr className="text-xs text-[var(--ax-muted)]"><th className="w-1/3 py-2 text-left font-semibold">{match.local_team_name}</th><th className="py-2 font-medium" /><th className="w-1/3 py-2 text-right font-semibold">{match.visitor_team_name}</th></tr></thead>
      <tbody className="divide-y divide-[var(--ax-line)]">{statRows.map((row) => <tr key={row.type}><td className="py-2.5 font-display text-xl tabular-nums text-[var(--ax-text)]">{count(match.local_team_id, row.type)}</td><td className="py-2.5 text-center text-[13px] text-[var(--ax-muted)]">{row.label}</td><td className="py-2.5 text-right font-display text-xl tabular-nums text-[var(--ax-text)]">{count(match.visitor_team_id, row.type)}</td></tr>)}</tbody>
    </table>
  </Card>

  const shouldShowOvertimePanel = match.match_phase === 'overtime'
    || match.match_phase === 'overtime_finished'
    || (match.status === 'finished' && match.local_score === match.visitor_score && (!match.match_phase || match.match_phase === 'regular'))
  const localTeam = { id: match.local_team_id || '', name: match.local_team_name || 'Equipo Local' }
  const visitorTeam = { id: match.visitor_team_id || '', name: match.visitor_team_name || 'Equipo Visitante' }

  return <article aria-label={`${match.local_team_name} contra ${match.visitor_team_name}`} className="ax-v2 space-y-5">
    <section className={cx('rounded-2xl border bg-[var(--ax-surface)] p-4 sm:rounded-[20px] sm:p-7', live ? 'border-[var(--ax-accent-line)]' : 'border-[var(--ax-line)]')}>
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ax-muted)]">
        <span>Fecha {match.date_number}{match.division_name ? ` · ${match.division_name}` : ''}{match.scheduled_time ? ` · ${match.scheduled_time.slice(0, 5)}` : ''}{match.court_number ? ` · Cancha ${match.court_number}` : ''}</span>
        <Badge tone={live ? 'success' : match.status === 'finished' ? 'neutral' : 'warning'}>{status}</Badge>
      </div>
      {steps && <PhaseBar steps={steps} />}
      <div className="mt-5 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 sm:gap-6">
        {sides.map((side, index) => <div key={side.id} className={cx('flex min-w-0 flex-col items-center gap-2 text-center sm:flex-row sm:gap-4', index === 0 ? 'sm:flex-row-reverse sm:text-right' : 'sm:text-left', index === 1 && 'order-3')}>
          <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-[14px] border border-[var(--ax-line)] bg-[var(--ax-surface-raised)] text-sm font-bold text-[var(--ax-text)] sm:h-16 sm:w-16">{side.logo ? <img src={side.logo} alt="" className="h-full w-full object-cover" /> : initialsOf(side.name || 'Equipo')}</span>
          <div className="min-w-0">
            <p className="line-clamp-2 font-display text-lg uppercase leading-5 tracking-[.02em] text-[var(--ax-text)] sm:text-[30px] sm:leading-8">{side.name || 'Por definir'}</p>
            <p className="mt-0.5 hidden text-[13px] text-[var(--ax-muted)] sm:block">{side.role}</p>
          </div>
        </div>)}
        <div className="order-2 flex flex-col items-center gap-2">
          <p className="font-display text-[48px] leading-none tracking-[.02em] text-[var(--ax-text)] tabular-nums sm:text-[76px]">{match.status === 'scheduled' ? 'VS' : `${localScore} – ${visitorScore}`}</p>
          <span className={cx('inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold sm:text-[13px]', live && !match.is_paused ? 'bg-[var(--ax-accent-soft)] text-[var(--ax-accent-text)]' : 'bg-[var(--ax-surface-raised)] text-[var(--ax-text-secondary)]')}>
            {live && !match.is_paused && <span aria-hidden="true" className="h-1.5 w-1.5 animate-pulse rounded-full bg-current" />}
            {clockLabel}{stoppageSeconds > 0 && live && <span className="text-[var(--ax-danger-text)]">{stoppageTimer}</span>}
          </span>
          {shootoutScore && <span className="text-xs font-semibold text-[var(--ax-warning-text)]">Penales {shootoutScore}</span>}
        </div>
      </div>
      {activeSinBins.length > 0 && <ul aria-label="Expulsiones temporales" className="mt-5 flex flex-wrap justify-center gap-2">
        {activeSinBins.map((bin) => <li key={bin.id || `${bin.player_id}-${bin.match_second}`} className="inline-flex items-center gap-2 rounded-full border border-[var(--ax-card-yellow-line)] bg-[var(--ax-card-yellow-soft)] py-1 pl-2 pr-3 text-xs font-semibold text-[var(--ax-text)]">
          <span aria-hidden="true" className="h-3.5 w-2.5 rounded-[2px] bg-[var(--ax-card-yellow)]" />
          {playerLabel(bin.player_id) || 'Jugador'} · vuelve en <span className="tabular-nums">{formatSeconds(bin.remaining)}</span>
        </li>)}
      </ul>}
      {canManage && (match.status === 'scheduled' || (live && !inShootout)) && <div className="mt-5 flex flex-wrap justify-center gap-2">
        {match.status === 'scheduled' && <Button variant="primary" icon={Play} disabled={saving} onClick={() => void changeStatus('live')}>Iniciar primer tiempo</Button>}
        {live && !inShootout && match.match_phase !== 'overtime' && <Button variant={match.is_paused ? 'primary' : 'secondary'} icon={Clock3} disabled={saving} onClick={() => void transitionPeriod()}>{periodActionText}</Button>}
        {isBasketball && live && match.match_phase === 'regular' && <Button variant='ghost' icon={Clock3} disabled={saving} onClick={() => void basketballAction('end_period')}>Finalizar tiempo</Button>}
        {isBasketball && live && match.match_phase === 'extra_time' && !match.is_paused && <Button variant='ghost' icon={Clock3} disabled={saving} onClick={() => void basketballAction('end_block')}>Finalizar tiempo</Button>}
        {isBasketball && live && match.match_phase === 'extra_time' && Math.abs(localScore - visitorScore) >= 2 && <Button variant='primary' icon={Check} disabled={saving} onClick={() => void basketballAction('finish')}>Finalizar partido</Button>}
        {live && <Button variant="ghost" icon={Pencil} onClick={() => { setCorrectionEvent(null); setCorrectionMode((current) => !current) }}>{correctionMode ? 'Cerrar corrección' : 'Corregir marcador'}</Button>}
      </div>}
      {isBasketball && live && match.match_phase === 'extra_time' && Math.abs(localScore - visitorScore) >= 2 && <div className="mx-auto mt-4 max-w-lg"><Notice tone="warning" icon={CircleAlert}>Hay 2 puntos de diferencia. En prórroga (muerte súbita) se recomienda finalizar el partido.</Notice></div>}
      {confirmEarlyFinish && <EarlyFinishNotice remaining={confirmEarlyFinish} onKeepPlaying={() => setConfirmEarlyFinish(null)} onFinishNow={() => { setConfirmEarlyFinish(null); void transitionPeriod(true) }} />}
      {correctionMode && canManage && <p className="mx-auto mt-4 max-w-lg rounded-[12px] bg-[var(--ax-surface-sunken)] px-3 py-2.5 text-center text-[13px] text-[var(--ax-text-secondary)]">Elige en la cronología la anotación que quieres anular. Queda registrada con su motivo.</p>}
      {canManage && loadedRules?.penalty_shootout_allowed && match.is_paused && isFootball8 && inShootout && live && <div className="mt-4 flex justify-center"><Button variant="accent" onClick={() => setShowShootout((current) => !current)}>{showShootout ? 'Ocultar tanda de penales' : 'Registrar tanda de penales'}</Button></div>}
      {canManage && loadedRules?.penalty_shootout_allowed && match.is_paused && !isFootball8 && (String(match.period) === 'second_half' || String(match.period) === 'extra_second_half') && <div className="mx-auto mt-4 max-w-lg">
        {shootoutDraft
          ? <form onSubmit={(formEvent) => { formEvent.preventDefault(); void registerShootout() }} className="ax-drop-in grid grid-cols-2 gap-2 rounded-[12px] border border-[var(--ax-line-strong)] p-3 sm:grid-cols-[1fr_1fr_auto]">
            <label><FieldLabel>{match.local_team_name}</FieldLabel><input type="number" min="0" inputMode="numeric" required value={shootoutDraft.local} onChange={(changeEvent) => setShootoutDraft({ ...shootoutDraft, local: changeEvent.target.value })} className={inputClass} /></label>
            <label><FieldLabel>{match.visitor_team_name}</FieldLabel><input type="number" min="0" inputMode="numeric" required value={shootoutDraft.visitor} onChange={(changeEvent) => setShootoutDraft({ ...shootoutDraft, visitor: changeEvent.target.value })} className={inputClass} /></label>
            <div className="col-span-2 flex items-end justify-end gap-2 sm:col-span-1"><Button variant="ghost" onClick={() => setShootoutDraft(null)}>Cancelar</Button><Button type="submit" variant="primary" disabled={saving}>Guardar tanda</Button></div>
          </form>
          : <div className="flex justify-center"><Button variant="accent" onClick={() => setShootoutDraft({ local: '0', visitor: '0' })}>Registrar tanda de penales</Button></div>}
      </div>}
      {actionError && <div className="mx-auto mt-4 max-w-lg"><Notice tone="danger" icon={CircleAlert} action={<button type="button" onClick={() => setActionError('')} aria-label="Cerrar aviso" className="cursor-pointer"><X size={15} /></button>}>{actionError}</Notice></div>}
    </section>

    {isFootball8 && showShootout && inShootout && <ShootoutPanel
      localTeamId={match.local_team_id}
      localTeamName={match.local_team_name}
      visitorTeamId={match.visitor_team_id}
      visitorTeamName={match.visitor_team_name}
      kicks={shootoutKicks}
      canManage={canManage}
      saving={saving}
      onRecord={recordShootoutKick}
    />}

    {shouldShowOvertimePanel && canManage && <RugbyOvertimePanel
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
    />}

    {canRecord
      ? <>
        <div className="flex gap-2 lg:hidden" role="group" aria-label="Equipo">
          {sides.map((side, index) => <button key={side.id} type="button" aria-pressed={(index === 0 ? 'local' : 'visitor') === mobileTeam} onClick={() => setMobileTeam(index === 0 ? 'local' : 'visitor')} className={cx('h-10 min-w-0 flex-1 cursor-pointer truncate rounded-full px-3 text-[13px] font-semibold', (index === 0 ? 'local' : 'visitor') === mobileTeam ? 'bg-[var(--ax-accent)] text-[var(--ax-on-accent)]' : 'border border-[var(--ax-line-strong)] text-[var(--ax-text-secondary)]')}>{side.name}</button>)}
        </div>
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,340px)_minmax(0,1fr)]">
          {actionCard(sides[0], 0)}
          <div className="order-last space-y-5 lg:order-none">{timelineCard}</div>
          {actionCard(sides[1], 1)}
        </div>
        {statsCard}
      </>
      : match.status === 'scheduled' && !events.length
        // Antes del partido no hay cronología ni estadísticas que mostrar.
        ? null
        : <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,380px)]">{timelineCard}{statsCard}</div>}
  </article>
}
