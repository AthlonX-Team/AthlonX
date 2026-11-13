import { footballNextYellowIsRed } from '../../../../../../lib/football'
import { supabase } from '../../../../../../lib/supabase'
import { MatchEvent } from '../_lib/types'
import type { useMatchHighlightState } from '../_hooks/use-match-highlight-state'
import type { createMatchStatusDerived } from './match-derived-a'
import type { createMatchStatsDerived } from './match-derived-b'
import type { createMatchBasketballActions } from './match-basketball-actions'
import type { createMatchPeriodActions } from './match-period-actions'
import type { createMatchShootoutActions } from './match-shootout-actions'

export function createMatchEventActions(
  ctx: ReturnType<typeof useMatchHighlightState> &
    ReturnType<typeof createMatchStatusDerived> &
    ReturnType<typeof createMatchStatsDerived> &
    ReturnType<typeof createMatchBasketballActions> &
    ReturnType<typeof createMatchPeriodActions> &
    ReturnType<typeof createMatchShootoutActions>
) {
  const {
    basketballAction,
    cardDraft,
    correctionEvent,
    correctionReason,
    events,
    isBasketball,
    isFootball,
    isScoringEvent,
    live,
    pendingScoreAction,
    points,
    secondsRef,
    setActionError,
    setCardDraft,
    setCorrectionEvent,
    setCorrectionMode,
    setCorrectionReason,
    setEventCorrections,
    setEvents,
    setPendingScoreAction,
    setSaving,
    status,
    match,
    canManage,
  } = ctx

  async function recordEvent(
    teamId: string,
    playerId: string | null,
    eventType:
      | 'try'
      | 'conversion'
      | 'penalty'
      | 'goal'
      | 'penalty_kick'
      | 'yellow_card'
      | 'red_card'
      | 'injured'
      | 'concussion'
      | 'basket_inside'
      | 'basket_outside'
      | 'basket_free_throw'
      | 'basket_foul',
    points: number
  ) {
    if (!supabase || !canManage || match.status !== 'live') return
    if (isBasketball) return basketballAction('event', { p_team_id: teamId, p_event_type: eventType, p_player_id: playerId })
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return
    setSaving(true)
    const newEvent = { match_id: match.id, team_id: teamId, player_id: playerId, event_type: eventType, points }
    const { data: savedEvent, error } = await supabase
      .from('match_events')
      .insert({ ...newEvent, match_second: secondsRef.current, created_by: user.id })
      .select('id, match_id, team_id, player_id, event_type, points, match_second, ' + 'created_at, is_corrected, correction_reason, corrected_at')
      .single()
    setSaving(false)
    if (error) return setActionError(error.message)
    if (isScoringEvent(eventType)) {
      const nextLocalScore =
        events.filter((event) => !event.is_corrected && event.team_id === match.local_team_id && isScoringEvent(event.event_type)).reduce((total, event) => total + (event.points || 0), 0) +
        (teamId === match.local_team_id ? points : 0)
      const nextVisitorScore =
        events.filter((event) => !event.is_corrected && event.team_id === match.visitor_team_id && isScoringEvent(event.event_type)).reduce((total, event) => total + (event.points || 0), 0) +
        (teamId === match.visitor_team_id ? points : 0)
      const { error: scoreError } = await supabase.from('matches').update({ local_score: nextLocalScore, visitor_score: nextVisitorScore }).eq('id', match.id)
      if (scoreError) return setActionError(scoreError.message)
    }
    setEvents((current) => [...current, (savedEvent ?? newEvent) as MatchEvent])
    window.dispatchEvent(new CustomEvent('athlonx-tournament-updated'))
  }

  // Corrige un evento de puntuacion sin borrar su registro original.
  async function correctScoringEvent() {
    if (!supabase || !canManage || !correctionEvent) return
    if (!correctionReason.trim()) return setActionError('Indica el motivo de la correccion.')

    setSaving(true)
    const { error } = isBasketball
      ? await supabase.rpc('basketball_match_action', {
          p_match_id: match.id,
          p_version: match.basketball_version ?? 0,
          p_action: 'correct',
          p_event_id: correctionEvent.id,
          p_reason: correctionReason.trim(),
        })
      : await supabase.rpc('correct_match_scoring_event', { p_event_id: correctionEvent.id, p_reason: correctionReason.trim() })
    setSaving(false)

    if (error) return setActionError(error.message)

    const correctedAt = new Date().toISOString()
    setEvents((current) =>
      current.map((event) =>
        event.id === correctionEvent.id
          ? {
              ...event,
              is_corrected: true,
              correction_reason: correctionReason.trim(),
              corrected_at: correctedAt,
            }
          : event
      )
    )
    setEventCorrections((current) => [
      {
        id: `local-${correctionEvent.id}`,
        match_event_id: correctionEvent.id,
        match_id: match.id,
        event_type: correctionEvent.event_type,
        points_removed: correctionEvent.points,
        reason: correctionReason.trim(),
        created_at: correctedAt,
      },
      ...current,
    ])
    setCorrectionEvent(null)
    setCorrectionReason('')
    setCorrectionMode(false)
    window.dispatchEvent(new CustomEvent('athlonx-tournament-updated'))
  }
  function confirmScoreAction() {
    if (!pendingScoreAction) return
    void recordEvent(pendingScoreAction.teamId, pendingScoreAction.playerId, pendingScoreAction.eventType, pendingScoreAction.points)
    setPendingScoreAction(null)
  }

  // Registra la tarjeta o incidencia elegida. En fútbol, la segunda amarilla suma también la roja.
  async function confirmCard() {
    if (!cardDraft) return
    const { teamId, type, playerId } = cardDraft
    const secondYellow =
      isFootball && type === 'yellow_card' && playerId
        ? footballNextYellowIsRed(
            events.filter((event) => !event.is_corrected),
            playerId
          )
        : false
    await recordEvent(teamId, playerId || null, type, 0)
    if (secondYellow) await recordEvent(teamId, playerId, 'red_card', 0)
    setCardDraft(null)
  }

  return {
    recordEvent,
    correctScoringEvent,
    confirmScoreAction,
    confirmCard,
  }
}
