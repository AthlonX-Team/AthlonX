import { matchClockLabel, periodActionLabel, phaseSteps } from '../../../../../../lib/match-clock'
import { footballPlayerCards } from '../../../../../../lib/football'
import { rugbyActiveSinBins, rugbySinBinSeconds } from '../../../../../../lib/rugby'
import type { useMatchHighlightState } from '../_hooks/use-match-highlight-state'
import type { createMatchStatusDerived } from './match-derived-a'

export function createMatchStatsDerived(ctx: ReturnType<typeof useMatchHighlightState> & ReturnType<typeof createMatchStatusDerived>) {
  const {
    activeEvents,
    breakTimer,
    clockPhases,
    events,
    isBasketball,
    isFootball,
    isFootballKnockout,
    isHalftime,
    isScoringEvent,
    localScore,
    matchPhase,
    modalityCode,
    periodLabel,
    points,
    regularPeriodLimit,
    seconds,
    shootoutScore,
    status,
    timer,
    visitorScore,
    match,
    rosters,
    canManage,
  } = ctx

  const isRugby = !isFootball && !isBasketball
  const sinBinSeconds = rugbySinBinSeconds(modalityCode)
  const live = match.status === 'live'
  const inShootout = isFootballKnockout && matchPhase === 'penalty_shootout'
  const canRecord = canManage && live && !inShootout && !(isBasketball && match.is_paused)
  const sides = [
    { id: match.local_team_id, name: match.local_team_name, logo: match.local_logo_url, score: localScore, role: 'Local' },
    { id: match.visitor_team_id, name: match.visitor_team_name, logo: match.visitor_logo_url, score: visitorScore, role: 'Visitante' },
  ]
  const rosterOf = (teamId: string) => rosters.filter((player) => player.team_id === teamId).sort((left, right) => (left.shirt_number ?? 999) - (right.shirt_number ?? 999))
  const playerById = (playerId?: string | null) => rosters.find((player) => player.player_id === playerId)
  const playerLabel = (playerId?: string | null) => {
    const player = playerById(playerId)
    return player ? `${player.shirt_number != null ? `#${player.shirt_number} ` : ''}${player.full_name}` : ''
  }
  const activeSinBins = isRugby && live ? rugbyActiveSinBins(activeEvents, seconds, sinBinSeconds) : []
  const isSentOff = (playerId: string) =>
    isFootball ? footballPlayerCards(activeEvents, playerId).sentOff : activeEvents.some((event) => event.player_id === playerId && event.event_type === 'red_card')
  const yellowCount = (playerId: string) => activeEvents.filter((event) => event.player_id === playerId && event.event_type === 'yellow_card').length
  const minuteOf = (second?: number | null) => `${Math.floor((second ?? 0) / 60)}'`
  const clockLabel = matchClockLabel({
    status: match.status,
    scheduledTime: match.scheduled_time,
    matchPhase: isBasketball && match.match_phase === 'extra_time' ? 'overtime' : match.match_phase,
    isPaused: match.is_paused,
    inShootout,
    isHalftime,
    breakTimer,
    periodLabel,
    timer,
  })
  const scoreButtons = isBasketball
    ? [
        { label: 'Dentro del arco', eventType: 'basket_inside' as const, points: 1 },
        { label: 'Fuera del arco', eventType: 'basket_outside' as const, points: 2 },
        { label: 'Tiro libre', eventType: 'basket_free_throw' as const, points: 1 },
        { label: 'Falta', eventType: 'basket_foul' as const, points: 0 },
      ]
    : isFootball
      ? [
          { label: 'Gol', eventType: 'goal' as const, points: 1 },
          { label: 'Gol de penal', eventType: 'penalty_kick' as const, points: 1 },
        ]
      : [
          { label: 'Try', eventType: 'try' as const, points: 5 },
          { label: 'Conversión', eventType: 'conversion' as const, points: 2 },
        ]
  const disciplineButtons = [
    { type: 'yellow_card' as const, label: 'Amarilla' },
    { type: 'red_card' as const, label: 'Roja' },
    { type: 'injured' as const, label: 'Lesión' },
    ...(isRugby ? [{ type: 'concussion' as const, label: 'Conmoción' }] : []),
  ]
  // Recorre los eventos en orden para mostrar el marcador después de cada anotación.
  const timeline = (() => {
    let local = 0
    let visitor = 0
    const ordered = [...events].sort((left, right) => (Date.parse(left.created_at || '') || 0) - (Date.parse(right.created_at || '') || 0))
    return ordered
      .map((event) => {
        if (!event.is_corrected && isScoringEvent(event.event_type)) {
          if (event.team_id === match.local_team_id) local += event.points || 0
          if (event.team_id === match.visitor_team_id) visitor += event.points || 0
        }
        return { event, score: `${local} – ${visitor}` }
      })
      .reverse()
  })()
  const steps = clockPhases
    ? phaseSteps(clockPhases, {
        status: match.status,
        period: match.period,
        // El estado de fase se lee de la base de datos; el de la fila llega con el partido.
        matchPhase: match.match_phase && match.match_phase !== 'regular' ? match.match_phase : matchPhase,
        isPaused: match.is_paused,
        hasShootoutScore: Boolean(shootoutScore),
      })
    : null
  const basketballPeriodText = !match.is_paused
    ? 'Pausar reloj'
    : match.match_phase !== 'extra_time' && seconds >= regularPeriodLimit
      ? localScore === visitorScore
        ? 'Preparar prórroga'
        : 'Finalizar partido'
      : 'Reanudar reloj'
  const periodActionText = isBasketball ? basketballPeriodText : periodActionLabel(match.period, match.is_paused)

  return {
    isRugby,
    sinBinSeconds,
    live,
    inShootout,
    canRecord,
    sides,
    rosterOf,
    playerById,
    playerLabel,
    activeSinBins,
    isSentOff,
    yellowCount,
    minuteOf,
    clockLabel,
    scoreButtons,
    disciplineButtons,
    timeline,
    steps,
    basketballPeriodText,
    periodActionText,
  }
}
