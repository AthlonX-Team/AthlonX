import { earlyFinishRemaining } from '../../../../../../lib/match-clock';
import { supabase } from '../../../../../../lib/supabase';
import { footballEightNextPhase, footballEightScoreFromEvents } from '../../../../../../lib/football-eight';
import { formatSeconds } from '../_components/match-row';
import type { useMatchHighlightState } from '../_hooks/use-match-highlight-state';
import type { createMatchStatusDerived } from './match-derived-a';
import type { createMatchStatsDerived } from './match-derived-b';
import type { createMatchBasketballActions } from './match-basketball-actions';

export function createMatchPeriodActions(ctx: ReturnType<typeof useMatchHighlightState> & ReturnType<typeof createMatchStatusDerived> & ReturnType<typeof createMatchStatsDerived> & ReturnType<typeof createMatchBasketballActions>) {
  const { basketballPeriodAction, events, isBasketball, isFootball8, isRugbyDiscipline, live, loadedRules, matchPhase, periodLimit, points, scoringEvents, secondsRef, setActionError, setConfirmEarlyFinish, setSaving, status, match, canManage } = ctx

  async function transitionPeriod(earlyFinishApproved = false) {
    if (!supabase || !canManage || match.status !== 'live') return
    if (isBasketball) return basketballPeriodAction()
    if (isFootball8) {
      if (!loadedRules || matchPhase === 'penalty_shootout') return
      const period = String(match.period || 'first_half')
      const elapsedSeconds = secondsRef.current
      const isExtraTime = period.startsWith('extra_')
      const isEarlyFinish = !isExtraTime
        && !match.is_paused
        && elapsedSeconds < periodLimit
      const earlyFinishConfirmed = isEarlyFinish && earlyFinishApproved
      if (isEarlyFinish && !earlyFinishApproved) {
        // Pide confirmación inline antes de cortar un tiempo que no ha terminado.
        setConfirmEarlyFinish(formatSeconds(Math.max(0, periodLimit - elapsedSeconds)))
        return
      }
      const { data: scoringEvents, error: scoreError } = await supabase
        .from('match_events')
        .select('team_id, event_type, points, is_corrected')
        .eq('match_id', match.id)
        .eq('is_corrected', false)
        .in('event_type', ['goal', 'penalty_kick'])
      if (scoreError) {
        return setActionError(scoreError.message || 'No se pudo consultar el marcador.')
      }
      const currentScore = footballEightScoreFromEvents(
        (scoringEvents || []).map((event) => ({
          teamId: event.team_id,
          eventType: event.event_type,
          points: event.points,
          isCorrected: event.is_corrected,
        })),
        match.local_team_id,
        match.visitor_team_id,
      )
      const nextPhase = footballEightNextPhase(
        period,
        Boolean(match.is_paused),
        currentScore.local === currentScore.visitor,
      )
      const scoreUpdate = {
        local_score: currentScore.local,
        visitor_score: currentScore.visitor,
      }
      const now = new Date().toISOString()
      const next = nextPhase === 'halftime'
        ? {
            ...scoreUpdate,
            early_finish_confirmed: earlyFinishConfirmed,
            period: 'second_half',
            is_paused: true,
            started_at: now,
            elapsed_seconds: 0,
            first_half_seconds: secondsRef.current,
          }
        : nextPhase === 'second_half'
          ? {
              ...scoreUpdate,
              early_finish_confirmed: earlyFinishConfirmed,
              is_paused: false,
              started_at: now,
              elapsed_seconds: 0,
            }
          : nextPhase === 'extra_time_ready'
            ? {
                ...scoreUpdate,
                early_finish_confirmed: earlyFinishConfirmed,
                period: 'extra_first_half',
                match_phase: 'extra_time',
                is_paused: true,
                elapsed_seconds: 0,
                second_half_seconds: secondsRef.current,
              }
            : nextPhase === 'extra_time'
              ? {
                  ...scoreUpdate,
                  early_finish_confirmed: earlyFinishConfirmed,
                  is_paused: false,
                  started_at: now,
                  elapsed_seconds: 0,
                }
              : nextPhase === 'penalty_shootout'
                ? {
                    ...scoreUpdate,
                    early_finish_confirmed: earlyFinishConfirmed,
                    match_phase: 'penalty_shootout',
                    is_paused: true,
                    extra_time_seconds: secondsRef.current,
                    elapsed_seconds: secondsRef.current,
                  }
                : {
                    ...scoreUpdate,
                    early_finish_confirmed: earlyFinishConfirmed,
                    status: 'finished',
                    is_paused: true,
                    finished_at: now,
                    elapsed_seconds: secondsRef.current,
                    ...(period === 'second_half'
                      ? { second_half_seconds: secondsRef.current }
                      : { extra_time_seconds: secondsRef.current }),
                  }
      setSaving(true)
      const { error } = await supabase.from('matches').update(next).eq('id', match.id)
      setSaving(false)
      if (error) return setActionError(error.message)
      window.dispatchEvent(new CustomEvent('athlonx-tournament-updated'))
      return
    }
    const currentPeriod = String(match.period || 'first_half')
    const isSecondHalf = currentPeriod === 'second_half'
    const isExtraFirstHalf = currentPeriod === 'extra_first_half'
    const isExtraSecondHalf = currentPeriod === 'extra_second_half'
    const isStartingSecond = Boolean(match.is_paused && isSecondHalf)
    const isStartingExtra = Boolean(match.is_paused && (isExtraFirstHalf || isExtraSecondHalf))
    const scoredEvents = events.filter((event) => !event.is_corrected).reduce((score, event) => {
      if (event.team_id === match.local_team_id) score.local += event.points || 0
      if (event.team_id === match.visitor_team_id) score.visitor += event.points || 0
      return score
    }, { local: 0, visitor: 0 })
    const isTied = scoredEvents.local === scoredEvents.visitor
    // Rugby avisa antes de cortar un tiempo que aún no termina, igual que fútbol 8.
    const rugbyRemaining = isRugbyDiscipline
      ? earlyFinishRemaining(currentPeriod, match.is_paused, secondsRef.current, periodLimit)
      : null
    if (rugbyRemaining !== null && !earlyFinishApproved) {
      setConfirmEarlyFinish(formatSeconds(rugbyRemaining))
      return
    }
    const rugbyFlag = isRugbyDiscipline ? { early_finish_confirmed: rugbyRemaining !== null && earlyFinishApproved } : {}
    const next = isStartingSecond
        ? { is_paused: false, started_at: new Date().toISOString(), elapsed_seconds: 0, second_half_seconds: 0, period: 'second_half', ...rugbyFlag }
      : isStartingExtra
        ? { is_paused: false, started_at: new Date().toISOString(), elapsed_seconds: 0, period: isExtraFirstHalf ? 'extra_first_half' : 'extra_second_half' }
      : currentPeriod === 'first_half'
        // En rugby el descanso empieza ahora: el reloj del descanso cuenta desde started_at.
        ? { is_paused: true, started_at: isRugbyDiscipline ? new Date().toISOString() : match.started_at, elapsed_seconds: isRugbyDiscipline ? 0 : secondsRef.current, first_half_seconds: secondsRef.current, period: 'second_half', ...rugbyFlag }
      : isExtraFirstHalf
        ? { is_paused: true, started_at: match.started_at, elapsed_seconds: secondsRef.current, period: 'extra_second_half' }
      : isExtraSecondHalf
        ? { status: 'finished', is_paused: true, started_at: match.started_at, elapsed_seconds: secondsRef.current, period: 'extra_second_half', local_score: scoredEvents.local, visitor_score: scoredEvents.visitor }
      // Las ligas permiten empates; la prórroga solo aplica cuando el empate
      // no está permitido, como ocurre en una fase eliminatoria.
      // En rugby el desempate es la prórroga de muerte súbita, que se inicia desde el partido finalizado.
      : isTied && loadedRules?.extra_time_allowed && !loadedRules.draws_allowed && !isRugbyDiscipline
        ? { is_paused: true, started_at: match.started_at, elapsed_seconds: 0, period: 'extra_first_half' }
        : { status: 'finished', is_paused: true, started_at: match.started_at, elapsed_seconds: secondsRef.current, second_half_seconds: secondsRef.current, period: 'second_half', local_score: scoredEvents.local, visitor_score: scoredEvents.visitor, ...rugbyFlag }
    const { error } = await supabase.from('matches').update(next).eq('id', match.id)
    if (error) return setActionError(error.message)
    window.dispatchEvent(new CustomEvent('athlonx-tournament-updated'))
    window.dispatchEvent(new CustomEvent('athlonx-tournament-updated'))
  }

  return {
    transitionPeriod,
  }
}
