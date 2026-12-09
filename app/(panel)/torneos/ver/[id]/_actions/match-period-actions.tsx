import { earlyFinishRemaining } from '../../../../../../lib/match-clock'
import { supabase } from '../../../../../../lib/supabase'
import { footballNextPhase, footballScoreFromEvents } from '../../../../../../lib/football-knockout'
import { formatSeconds } from '../_components/match-row'
import { createMatchFootballPeriod } from './match-football-period'
import type { useMatchHighlightState } from '../_hooks/use-match-highlight-state'
import type { createMatchStatusDerived } from './match-derived-a'
import type { createMatchStatsDerived } from './match-derived-b'
import type { createMatchBasketballActions } from './match-basketball-actions'

export function createMatchPeriodActions(
  ctx: ReturnType<typeof useMatchHighlightState> & ReturnType<typeof createMatchStatusDerived> & ReturnType<typeof createMatchStatsDerived> & ReturnType<typeof createMatchBasketballActions>
) {
  const {
    basketballPeriodAction,
    events,
    isBasketball,
    isFootballKnockout,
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
  const { transitionFootballPeriod } = createMatchFootballPeriod(ctx)

  async function transitionPeriod(earlyFinishApproved = false) {
    if (!supabase || !canManage || match.status !== 'live') return
    if (isBasketball) return basketballPeriodAction()
    if (isFootballKnockout) return transitionFootballPeriod(earlyFinishApproved)
    const currentPeriod = String(match.period || 'first_half')
    const isSecondHalf = currentPeriod === 'second_half'
    const isExtraFirstHalf = currentPeriod === 'extra_first_half'
    const isExtraSecondHalf = currentPeriod === 'extra_second_half'
    const isStartingSecond = Boolean(match.is_paused && isSecondHalf)
    const isStartingExtra = Boolean(match.is_paused && (isExtraFirstHalf || isExtraSecondHalf))
    const scoredEvents = events
      .filter((event) => !event.is_corrected)
      .reduce(
        (score, event) => {
          if (event.team_id === match.local_team_id) score.local += event.points || 0
          if (event.team_id === match.visitor_team_id) score.visitor += event.points || 0
          return score
        },
        { local: 0, visitor: 0 }
      )
    const isTied = scoredEvents.local === scoredEvents.visitor
    // Rugby avisa antes de cortar un tiempo que aún no termina, igual que el fútbol por llave.
    const rugbyRemaining = isRugbyDiscipline ? earlyFinishRemaining(currentPeriod, match.is_paused, secondsRef.current, periodLimit) : null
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
          ? // En rugby el descanso empieza ahora: el reloj del descanso cuenta desde started_at.
            {
              is_paused: true,
              started_at: isRugbyDiscipline ? new Date().toISOString() : match.started_at,
              elapsed_seconds: isRugbyDiscipline ? 0 : secondsRef.current,
              first_half_seconds: secondsRef.current,
              period: 'second_half',
              ...rugbyFlag,
            }
          : isExtraFirstHalf
            ? { is_paused: true, started_at: match.started_at, elapsed_seconds: secondsRef.current, period: 'extra_second_half' }
            : isExtraSecondHalf
              ? {
                  status: 'finished',
                  is_paused: true,
                  started_at: match.started_at,
                  elapsed_seconds: secondsRef.current,
                  period: 'extra_second_half',
                  local_score: scoredEvents.local,
                  visitor_score: scoredEvents.visitor,
                }
              : // Las ligas permiten empates; la prórroga solo aplica cuando el empate
                // no está permitido, como ocurre en una fase eliminatoria.
                // En rugby el desempate es la prórroga de muerte súbita, que se inicia desde el partido finalizado.
                isTied && loadedRules?.extra_time_allowed && !loadedRules.draws_allowed && !isRugbyDiscipline
                ? { is_paused: true, started_at: match.started_at, elapsed_seconds: 0, period: 'extra_first_half' }
                : {
                    status: 'finished',
                    is_paused: true,
                    started_at: match.started_at,
                    elapsed_seconds: secondsRef.current,
                    second_half_seconds: secondsRef.current,
                    period: 'second_half',
                    local_score: scoredEvents.local,
                    visitor_score: scoredEvents.visitor,
                    ...rugbyFlag,
                  }
    const { error } = await supabase.from('matches').update(next).eq('id', match.id)
    if (error) return setActionError(error.message)
    window.dispatchEvent(new CustomEvent('athlonx-tournament-updated'))
    window.dispatchEvent(new CustomEvent('athlonx-tournament-updated'))
  }

  return {
    transitionPeriod,
  }
}
