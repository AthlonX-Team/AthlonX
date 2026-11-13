import { supabase } from '../../../../../../lib/supabase'
import { footballEightNextPhase, footballEightScoreFromEvents } from '../../../../../../lib/football-eight'
import { formatSeconds } from '../_components/match-row'
import type { useMatchHighlightState } from '../_hooks/use-match-highlight-state'
import type { createMatchStatusDerived } from './match-derived-a'
import type { createMatchStatsDerived } from './match-derived-b'
import type { createMatchBasketballActions } from './match-basketball-actions'

// Cambio de periodo del fútbol 8: fases, marcador y guardado propios de esta modalidad.
export function createMatchFootball8Period(
  ctx: ReturnType<typeof useMatchHighlightState> & ReturnType<typeof createMatchStatusDerived> & ReturnType<typeof createMatchStatsDerived> & ReturnType<typeof createMatchBasketballActions>
) {
  const {
    basketballPeriodAction,
    events,
    isBasketball,
    isFootball8,
    isRugbyDiscipline,
    live,
    loadedRules,
    matchPhase,
    periodLimit,
    points,
    scoringEvents,
    secondsRef,
    setActionError,
    setConfirmEarlyFinish,
    setSaving,
    status,
    match,
    canManage,
  } = ctx

  async function transitionFootball8Period(earlyFinishApproved = false) {
    if (!loadedRules || matchPhase === 'penalty_shootout') return
    const period = String(match.period || 'first_half')
    const elapsedSeconds = secondsRef.current
    const isExtraTime = period.startsWith('extra_')
    const isEarlyFinish = !isExtraTime && !match.is_paused && elapsedSeconds < periodLimit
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
      match.visitor_team_id
    )
    const nextPhase = footballEightNextPhase(period, Boolean(match.is_paused), currentScore.local === currentScore.visitor)
    const scoreUpdate = {
      local_score: currentScore.local,
      visitor_score: currentScore.visitor,
    }
    const now = new Date().toISOString()
    const next =
      nextPhase === 'halftime'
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
                    ...(period === 'second_half' ? { second_half_seconds: secondsRef.current } : { extra_time_seconds: secondsRef.current }),
                  }
    setSaving(true)
    const { error } = await supabase.from('matches').update(next).eq('id', match.id)
    setSaving(false)
    if (error) return setActionError(error.message)
    window.dispatchEvent(new CustomEvent('athlonx-tournament-updated'))
    return
  }

  return { transitionFootball8Period }
}
