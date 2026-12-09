import type { useMatchHighlightState } from '../_hooks/use-match-highlight-state'

export function createMatchStatusDerived(ctx: ReturnType<typeof useMatchHighlightState>) {
  const { breakElapsedSeconds, events, halftimeSeconds, isBasketball, isFootball, isScoringEvent, periodLimit, regularPeriodLimit, seconds, match } = ctx

  const status =
    match.match_phase === 'overtime'
      ? 'En prórroga'
      : match.match_phase === 'overtime_finished'
        ? 'Prórroga finalizada'
        : match.status === 'live'
          ? 'En vivo'
          : match.status === 'finished'
            ? 'Finalizado'
            : match.status === 'cancelled'
              ? 'Cancelado'
              : 'Programado'
  const activeEvents = events.filter((event) => !event.is_corrected)
  const points = activeEvents.reduce((total, event) => total + (event.points || 0), 0)
  const inOvertimeClock = match.match_phase === 'overtime' || isBasketball
  const regularSeconds = inOvertimeClock ? seconds : Math.min(seconds, periodLimit)
  const stoppageSeconds = inOvertimeClock ? 0 : Math.max(0, seconds - periodLimit)
  const timer = `${String(Math.floor(regularSeconds / 60)).padStart(2, '0')}:${String(regularSeconds % 60).padStart(2, '0')}`
  const stoppageTimer = `+${String(Math.floor(stoppageSeconds / 60)).padStart(2, '0')}:${String(stoppageSeconds % 60).padStart(2, '0')}`
  const periodLabel = isBasketball
    ? String(match.period).startsWith('extra_')
      ? 'prórroga'
      : 'periodo'
    : match.period === 'extra_second_half'
      ? 'segundo tiempo extra'
      : String(match.period).startsWith('extra_')
        ? 'tiempo extra'
        : match.period === 'second_half'
          ? 'segundo tiempo'
          : 'primer tiempo'
  const firstHalfSummary = match.period === 'first_half' ? seconds : (match.first_half_seconds ?? 0)
  const firstHalfTimer = `${String(Math.floor(Math.min(firstHalfSummary, regularPeriodLimit) / 60)).padStart(2, '0')}:${String(Math.min(firstHalfSummary, regularPeriodLimit) % 60).padStart(2, '0')}`
  const firstHalfStoppage = `+${String(Math.floor(Math.max(0, firstHalfSummary - regularPeriodLimit) / 60)).padStart(2, '0')}:${String(Math.max(0,
    firstHalfSummary - regularPeriodLimit) % 60).padStart(2,
    '0')}`
  const secondHalfSummary = match.status === 'finished' || String(match.period).startsWith('extra_') ? (match.second_half_seconds ?? 0) : seconds
  const secondHalfTimer = `${String(Math.floor(Math.min(secondHalfSummary, regularPeriodLimit) / 60)).padStart(2,
    '0')}:${String(Math.min(secondHalfSummary, regularPeriodLimit) % 60).padStart(2,
    '0')}`
  const secondHalfStoppage = `+${String(Math.floor(Math.max(0, secondHalfSummary - regularPeriodLimit) / 60)).padStart(2, '0')}:${String(Math.max(0,
    secondHalfSummary - regularPeriodLimit) % 60).padStart(2,
    '0')}`
  const secondHalfLabel =
    match.period !== 'second_half' && !String(match.period).startsWith('extra_')
      ? 'Pendiente'
      : match.is_paused && match.period === 'second_half' && match.status !== 'finished'
        ? 'Pendiente'
        : `${secondHalfTimer}${secondHalfSummary > regularPeriodLimit ? ` ${secondHalfStoppage}` : ''}`
  const breakRemainingSeconds = Math.max(0, halftimeSeconds - breakElapsedSeconds)
  const breakTimer = `${String(Math.floor(breakRemainingSeconds / 60)).padStart(2, '0')}:${String(breakRemainingSeconds % 60).padStart(2, '0')}`
  const periodActionClass =
    match.is_paused && (match.period === 'second_half' || String(match.period).startsWith('extra_'))
      ? 'rounded-[5px] bg-[#b4ff45] px-4 py-3 text-sm font-bold text-[#07131e]'
      : 'rounded-[5px] border border-[#ff7d88] px-4 py-3 text-sm font-bold text-[#ffb0b7]'

  // Filtra únicamente los eventos de puntuación que todavía afectan el marcador.
  const scoringEvents = events.filter((event) => !event.is_corrected && isScoringEvent(event.event_type))

  // Identifica el equipo asociado a cada evento para mostrarlo en la corrección.
  function getEventTeamName(teamId: string) {
    return teamId === match.local_team_id ? match.local_team_name : match.visitor_team_name
  }

  const localScore = activeEvents.filter((event) => event.team_id === match.local_team_id && isScoringEvent(event.event_type)).reduce((total, event) => total + (event.points || 0), 0)
  const visitorScore = activeEvents.filter((event) => event.team_id === match.visitor_team_id && isScoringEvent(event.event_type)).reduce((total, event) => total + (event.points || 0), 0)
  const scoreLabel = match.status === 'scheduled' ? 'VS' : `${localScore} - ${visitorScore}`
  const statRows = isBasketball
    ? [
        { label: 'Dentro del arco', type: 'basket_inside' },
        { label: 'Fuera del arco', type: 'basket_outside' },
        { label: 'Tiros libres', type: 'basket_free_throw' },
        { label: 'Faltas', type: 'basket_foul' },
      ]
    : isFootball
      ? [
          { label: 'Goles', type: 'goal' },
          { label: 'Penales', type: 'penalty_kick' },
          { label: 'Tarjetas amarillas', type: 'yellow_card' },
          { label: 'Tarjetas rojas', type: 'red_card' },
        ]
      : [
          { label: 'Tries', type: 'try' },
          { label: 'Conversiones', type: 'conversion' },
          { label: 'Tarjetas amarillas', type: 'yellow_card' },
          { label: 'Tarjetas rojas', type: 'red_card' },
        ]

  // Cuenta los eventos activos de un tipo y equipo específico.
  function count(teamId: string | null, eventType: string) {
    return activeEvents.filter((event) => event.team_id === teamId && event.event_type === eventType).length
  }

  return {
    status,
    activeEvents,
    points,
    inOvertimeClock,
    regularSeconds,
    stoppageSeconds,
    timer,
    stoppageTimer,
    periodLabel,
    firstHalfSummary,
    firstHalfTimer,
    firstHalfStoppage,
    secondHalfSummary,
    secondHalfTimer,
    secondHalfStoppage,
    secondHalfLabel,
    breakRemainingSeconds,
    breakTimer,
    periodActionClass,
    scoringEvents,
    getEventTeamName,
    localScore,
    visitorScore,
    scoreLabel,
    statRows,
    count,
  }
}
