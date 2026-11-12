import { useEffect, useRef, useState } from 'react';
import { isHalftime, isHalftime as isHalftimeState, sportClocks } from '../../../../../../lib/match-clock';
import { basketball } from '../../../../../../lib/basketball';
import { supabase } from '../../../../../../lib/supabase';
import { Match, MatchEvent, MatchEventCorrection, MatchRules, RosterEntry, ShootoutKick } from '../_lib/types';

// Estado, reloj y efectos del partido destacado. Devuelve todo lo que declara el bloque.
export function useMatchHighlightState({ match, initialEvents, corrections, rosters, canManage, rules }: { match: Match; initialEvents: MatchEvent[]; corrections: MatchEventCorrection[]; rosters: RosterEntry[]; canManage: boolean; rules: MatchRules | null }) {
  const [seconds, setSeconds] = useState(match.elapsed_seconds || 0)
  const [loadedRules, setLoadedRules] = useState<MatchRules | null>(rules)
  const [isFootball, setIsFootball] = useState(false)
  const [isFootball8, setIsFootball8] = useState(false)
  const [disciplineCode, setDisciplineCode] = useState('')
  const [basketballTimes, setBasketballTimes] = useState({ period: 10, overtime: 10 })
  const isBasketball = disciplineCode === 'baloncesto'
  // Duraciones de la configuración del torneo, por si la modalidad no trae reglas propias.
  const [competitionTimes, setCompetitionTimes] = useState<{ half?: number | null; halftime?: number | null }>({})
  const [matchPhase, setMatchPhase] = useState('regular')
  const [shootoutScore, setShootoutScore] = useState<string | null>(null)
  // Controla la tanda visual y sus tiros registrados en Supabase.
  const [shootoutKicks, setShootoutKicks] = useState<ShootoutKick[]>([])
  const [showShootout, setShowShootout] = useState(false)
  const isRugbyDiscipline = disciplineCode === 'rugby'
  const regularPeriodLimit = (isBasketball ? basketballTimes.period : (loadedRules?.half_duration_minutes || competitionTimes.half || 7)) * 60
  const extraPeriodLimit = isBasketball ? basketballTimes.overtime * 60 : isFootball8 ? 600 : (loadedRules?.extra_time_half_minutes || 5) * 60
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
  const scoringEventTypes = isFootball
    ? ['goal', 'penalty_kick']
    : isBasketball ? ['basket_inside', 'basket_outside', 'basket_free_throw']
    : ['try', 'conversion', 'penalty']

  // Mantiene los eventos de puntuación separados por disciplina.
  function isScoringEvent(eventType: string) {
    return scoringEventTypes.includes(eventType)
  }

  // Devuelve el nombre visible de cada evento según la disciplina.
  function getEventTypeLabel(eventType: string) {
    const labels: Record<string, string> = {
      try: 'Try',
      conversion: 'Conversión',
      penalty: 'Penal',
      goal: 'Gol',
      penalty_kick: 'Penal',
      basket_inside: 'Dentro del arco',
      basket_outside: 'Fuera del arco',
      basket_free_throw: 'Tiro libre',
      basket_foul: 'Falta',
    }
    return labels[eventType] || eventType
  }

  useEffect(() => {
    let active = true
    if (!supabase) return () => { active = false }
    void (async () => {
      setLoadedRules(null)
      setIsFootball8(false)
      setDisciplineCode('')
      setCompetitionTimes({})
      setMatchPhase('regular')
      setShootoutScore(null)
      setShootoutKicks([])
      setShowShootout(false)
      const { data } = await supabase
        .from('matches')
        .select('match_phase, shootout_local_score, shootout_visitor_score, fixtures!inner(tournament_id)')
        .eq('id', match.id)
        .maybeSingle()
      const tournamentId = (data?.fixtures as { tournament_id?: string } | null)?.tournament_id
      if (active && data) {
        setMatchPhase(data.match_phase || 'regular')
        if (data.shootout_local_score != null && data.shootout_visitor_score != null) setShootoutScore(`${data.shootout_local_score} - ${data.shootout_visitor_score}`)
      }
      const { data: kickData } = await supabase
        .from('match_shootout_kicks')
        .select('id, round_number, team_id, result')
        .eq('match_id', match.id)
        .order('round_number', { ascending: true })
        .order('created_at', { ascending: true })
      if (active) setShootoutKicks((kickData || []) as ShootoutKick[])
      if (!tournamentId) return
      const { data: tournament } = await supabase
        .from('tournaments')
        .select('modality_id, discipline_id')
        .eq('id', tournamentId)
        .maybeSingle()
      if (tournament?.discipline_id) {
        const { data: discipline } = await supabase.from('disciplines')
          .select('code').eq('id', tournament.discipline_id).maybeSingle()
        if (active) {
          setIsFootball(discipline?.code === 'futbol')
          setDisciplineCode(discipline?.code || '')
        }
        if (active && discipline?.code === 'baloncesto') {
          const { data: basketballSettings } = await supabase.from('tournament_basketball_settings').select('period_minutes, overtime_minutes').eq('tournament_id', tournamentId).maybeSingle()
          if (basketballSettings) setBasketballTimes({ period: basketballSettings.period_minutes, overtime: basketballSettings.overtime_minutes })
        }
      }
      if (!tournament?.modality_id) return
      const [{ data: modalityRules }, { data: modality }, { data: settings }] = await Promise.all([supabase
        .from('sport_modality_rules')
        .select('half_duration_minutes, extra_time_allowed, extra_time_half_minutes, penalty_shootout_allowed, draws_allowed')
        .eq('modality_id', tournament.modality_id)
        .maybeSingle(),
        supabase.from('sport_modalities').select('code').eq('id', tournament.modality_id).maybeSingle(),
        supabase.from('tournament_competition_settings')
          .select('half_duration_minutes, halftime_duration_minutes')
          .eq('tournament_id', tournamentId)
          .maybeSingle(),
      ])
      if (active) {
        const football8 = modality?.code === 'futbol-8'
        setIsFootball8(football8)
        setModalityCode(modality?.code || '')
        setCompetitionTimes({ half: settings?.half_duration_minutes, halftime: settings?.halftime_duration_minutes })
        setLoadedRules(modalityRules ? {
          ...modalityRules,
          half_duration_minutes: settings?.half_duration_minutes
            ?? modalityRules.half_duration_minutes,
          halftime_duration_minutes: settings?.halftime_duration_minutes
            ?? 5,
          draws_allowed: football8 ? false : modalityRules.draws_allowed,
        } as MatchRules : null)
      }
    })()
    return () => { active = false }
  }, [match.id, rules])
  const secondsRef = useRef(0)
  useEffect(() => { const initialSeconds = match.elapsed_seconds || 0; secondsRef.current = initialSeconds; setSeconds(initialSeconds) }, [match.id, match.elapsed_seconds])
  useEffect(() => { setEvents(initialEvents) }, [initialEvents, match.id])
  useEffect(() => { setEventCorrections(corrections) }, [corrections, match.id])
  useEffect(() => {
    if (match.status !== 'live' || match.is_paused) return
    const inOvertime = match.match_phase === 'overtime' && Boolean(match.overtime_started_at)
    const startedAt = inOvertime
      ? new Date(match.overtime_started_at as string).getTime()
      : match.started_at ? new Date(match.started_at).getTime() : Date.now()
    const baseSeconds = inOvertime ? 0 : (match.elapsed_seconds || 0)
    const updateClock = () => {
      const nextSeconds = baseSeconds + Math.max(0, Math.floor((Date.now() - startedAt) / 1000))
      secondsRef.current = nextSeconds
      setSeconds(nextSeconds)
    }
    updateClock()
    const timer = window.setInterval(updateClock, 1000)
    return () => window.clearInterval(timer)
  }, [match.id, match.status, match.is_paused, match.started_at, match.elapsed_seconds, match.match_phase, match.overtime_started_at])
  const halftimeSeconds = (loadedRules?.halftime_duration_minutes || competitionTimes.halftime || 5) * 60
  // Fútbol 8 y rugby comparten barra de fases y descanso con reloj.
  const clockPhases = isFootball8 ? sportClocks.football8 : isRugbyDiscipline ? sportClocks.rugby : isBasketball ? sportClocks.basketball : null
  const isHalftime = Boolean(clockPhases)
    && isHalftimeState({ status: match.status, period: match.period, isPaused: match.is_paused })
  // Actualiza el reloj del descanso usando la hora en que terminó el primer tiempo.
  useEffect(() => {
    if (!isHalftime || !match.started_at) {
      setBreakElapsedSeconds(0)
      return
    }
    const startedAt = new Date(match.started_at).getTime()
    const updateBreakClock = () => {
      const elapsed = Math.floor((Date.now() - startedAt) / 1000)
      setBreakElapsedSeconds(Math.min(halftimeSeconds, Math.max(0, elapsed)))
    }
    updateBreakClock()
    const timer = window.setInterval(updateBreakClock, 1000)
    return () => window.clearInterval(timer)
  }, [halftimeSeconds, isHalftime, match.started_at])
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
    isFootball8,
    setIsFootball8,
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
