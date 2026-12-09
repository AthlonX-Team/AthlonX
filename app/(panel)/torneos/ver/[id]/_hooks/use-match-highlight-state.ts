import { getEventTypeLabel } from '../_lib/match-event-labels'
import { useEffect, useRef, useState } from 'react'
import { isExtraHalftime, isHalftime as isHalftimeState, sportClocks } from '../../../../../../lib/match-clock'
import type { FootballTiebreakMode } from '../../../../../../lib/football-knockout'
import { basketball } from '../../../../../../lib/basketball'
import { supabase } from '../../../../../../lib/supabase'
import { Match, MatchEvent, MatchEventCorrection, MatchRules, RosterEntry, ShootoutKick } from '../_lib/types'

// Estado, reloj y efectos del partido destacado. Devuelve todo lo que declara el bloque.
export function useMatchHighlightState({
  match,
  initialEvents,
  corrections,
  rosters,
  canManage,
  rules,
}: {
  match: Match
  initialEvents: MatchEvent[]
  corrections: MatchEventCorrection[]
  rosters: RosterEntry[]
  canManage: boolean
  rules: MatchRules | null
}) {
  const [seconds, setSeconds] = useState(match.elapsed_seconds || 0)
  const [loadedRules, setLoadedRules] = useState<MatchRules | null>(rules)
  const [isFootball, setIsFootball] = useState(false)
  const [isFootballKnockout, setIsFootballKnockout] = useState(false)
  const [disciplineCode, setDisciplineCode] = useState('')
  const [basketballTimes, setBasketballTimes] = useState({ period: 10, overtime: 10 })
  const isBasketball = disciplineCode === 'baloncesto'
  // Duraciones de la configuración del torneo, por si la modalidad no trae reglas propias.
  // En fútbol por llave también trae el desempate: tiempo extra (minutos y descanso) o penales directos.
  const [competitionTimes, setCompetitionTimes] = useState<{
    half?: number | null
    halftime?: number | null
    tiebreak?: FootballTiebreakMode
    extraHalf?: number | null
    extraHalftime?: number | null
    // Fútbol por llave: falso en la fase de liga, donde el partido puede terminar empatado.
    decisive?: boolean
  }>({})
  const [matchPhase, setMatchPhase] = useState('regular')
  const [shootoutScore, setShootoutScore] = useState<string | null>(null)
  // Controla la tanda visual y sus tiros registrados en Supabase.
  const [shootoutKicks, setShootoutKicks] = useState<ShootoutKick[]>([])
  const [showShootout, setShowShootout] = useState(false)
  const isRugbyDiscipline = disciplineCode === 'rugby'
  const regularPeriodLimit = (isBasketball ? basketballTimes.period : loadedRules?.half_duration_minutes || competitionTimes.half || 7) * 60
  const extraPeriodLimit = isBasketball ? basketballTimes.overtime * 60 : isFootballKnockout ? (competitionTimes.extraHalf || 5) * 60 : (loadedRules?.extra_time_half_minutes || 5) * 60
  const periodLimit = String(match.period).startsWith('extra_') ? extraPeriodLimit : regularPeriodLimit
  const [saving, setSaving] = useState(false)
  // Controla el tiempo transcurrido durante el descanso.
  const [breakElapsedSeconds, setBreakElapsedSeconds] = useState(0)
  const [events, setEvents] = useState<MatchEvent[]>(initialEvents)
  const [eventCorrections, setEventCorrections] = useState<MatchEventCorrection[]>(corrections)
  const [pendingScoreAction, setPendingScoreAction] = useState<{
    teamId: string
    playerId: string | null
    label: string
    eventType: 'try' | 'conversion' | 'penalty' | 'goal' | 'penalty_kick'
    points: number
  } | null>(null)
  const [correctionEvent, setCorrectionEvent] = useState<MatchEvent | null>(null)
  const [correctionReason, setCorrectionReason] = useState('')
  const [correctionMode, setCorrectionMode] = useState(false)
  const [modalityCode, setModalityCode] = useState('')
  const [actionError, setActionError] = useState('')
  const [confirmEarlyFinish, setConfirmEarlyFinish] = useState<string | null>(null)
  const [selectedPlayers, setSelectedPlayers] = useState<Record<string, string>>({})
  const [mobileTeam, setMobileTeam] = useState<'local' | 'visitor'>('local')
  const [shootoutDraft, setShootoutDraft] = useState<{ local: string; visitor: string } | null>(null)
  // Tarjeta o incidencia que se está registrando: abre el panel inline del equipo.
  const [cardDraft, setCardDraft] = useState<{ teamId: string; type: 'yellow_card' | 'red_card' | 'injured' | 'concussion'; playerId: string } | null>(null)
  const [overtimeFinished, setOvertimeFinished] = useState(false)
  const scoringEventTypes = isFootball ? ['goal', 'penalty_kick'] : isBasketball ? ['basket_inside', 'basket_outside', 'basket_free_throw'] : ['try', 'conversion', 'penalty']

  // Mantiene los eventos de puntuación separados por disciplina.
  function isScoringEvent(eventType: string) {
    return scoringEventTypes.includes(eventType)
  }

  const secondsRef = useRef(0)
  // Fútbol por llave y rugby comparten barra de fases y descanso con reloj. El fútbol con penales directos no tiene tiempo extra.
  const footballClock =
    competitionTimes.decisive === false
      ? sportClocks.footballLeague
      : competitionTimes.tiebreak === 'penalties'
        ? sportClocks.footballPenalties
        : sportClocks.football
  const clockPhases = isFootballKnockout ? footballClock : isRugbyDiscipline ? sportClocks.rugby : isBasketball ? sportClocks.basketball : null
  const clockState = { status: match.status, period: match.period, isPaused: match.is_paused }
  // Descanso entre los dos tiempos extra del fútbol, si el torneo lo configuró.
  const isExtraBreak = isFootballKnockout && isExtraHalftime(clockState, competitionTimes.extraHalftime || 0)
  const isHalftime = (Boolean(clockPhases) && isHalftimeState(clockState)) || isExtraBreak
  const halftimeSeconds = (isExtraBreak ? competitionTimes.extraHalftime || 0 : loadedRules?.halftime_duration_minutes || competitionTimes.halftime || 5) * 60
  // Actualiza el reloj del descanso usando la hora en que terminó el primer tiempo.
  // Básquet valida reloj, periodo y ganador en el servidor; cada acción lleva la versión del partido.
  return {
    match,
    initialEvents,
    corrections,
    rosters,
    canManage,
    rules,
    seconds,
    setSeconds,
    loadedRules,
    setLoadedRules,
    isFootball,
    setIsFootball,
    isFootballKnockout,
    setIsFootballKnockout,
    disciplineCode,
    setDisciplineCode,
    basketballTimes,
    setBasketballTimes,
    isBasketball,
    competitionTimes,
    setCompetitionTimes,
    matchPhase,
    setMatchPhase,
    shootoutScore,
    setShootoutScore,
    shootoutKicks,
    setShootoutKicks,
    showShootout,
    setShowShootout,
    isRugbyDiscipline,
    regularPeriodLimit,
    extraPeriodLimit,
    periodLimit,
    saving,
    setSaving,
    breakElapsedSeconds,
    setBreakElapsedSeconds,
    events,
    setEvents,
    eventCorrections,
    setEventCorrections,
    pendingScoreAction,
    setPendingScoreAction,
    correctionEvent,
    setCorrectionEvent,
    correctionReason,
    setCorrectionReason,
    correctionMode,
    setCorrectionMode,
    modalityCode,
    setModalityCode,
    actionError,
    setActionError,
    confirmEarlyFinish,
    setConfirmEarlyFinish,
    selectedPlayers,
    setSelectedPlayers,
    mobileTeam,
    setMobileTeam,
    shootoutDraft,
    setShootoutDraft,
    cardDraft,
    setCardDraft,
    overtimeFinished,
    setOvertimeFinished,
    scoringEventTypes,
    isScoringEvent,
    getEventTypeLabel,
    secondsRef,
    halftimeSeconds,
    clockPhases,
    isHalftime,
  }
}
