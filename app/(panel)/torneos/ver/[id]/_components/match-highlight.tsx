'use client'

import { Brain, Check, CircleAlert, Clock3, HeartPulse, Pencil, Play, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { RugbyOvertimePanel } from '../../../../../../Components/rugby-overtime-panel'
import { EarlyFinishNotice, PhaseBar } from '../../../../../../Components/match-clock-ui'
import { earlyFinishRemaining, isHalftime as isHalftimeState, matchClockLabel, periodActionLabel, phaseSteps, sportClocks } from '../../../../../../lib/match-clock'
import { basketball } from '../../../../../../lib/basketball'
import { Badge, Button, buttonClass, Card, initialsOf, CardHeader, cx, FieldLabel, inputClass, Notice, Select } from '../../../../../../Components/mi-equipo/ui';
import { footballNextYellowIsRed, footballPlayerCards } from '../../../../../../lib/football'
import { rugbyActiveSinBins, rugbySinBinSeconds } from '../../../../../../lib/rugby'
import { supabase } from '../../../../../../lib/supabase'
import {
  footballEightNextPhase,
  footballEightScoreFromEvents,
} from '../../../../../../lib/football-eight'
import { formatSeconds } from './match-row';
import { ShootoutPanel } from './shootout-panel';
import { Match, MatchEvent, MatchEventCorrection, MatchRules, RosterEntry, ShootoutKick } from '../_lib/types';

export function MatchHighlight({ match, events: initialEvents = [], corrections = [], rosters = [], canManage = false, rules = null }: { match: Match; events?: MatchEvent[]; corrections?: MatchEventCorrection[]; rosters?: RosterEntry[]; canManage?: boolean; rules?: MatchRules | null }) {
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
  async function basketballAction(action: string, args: Record<string, unknown> = {}) {
    if (!supabase || !canManage) return
    setSaving(true)
    const { error } = await supabase.rpc('basketball_match_action', { p_match_id: match.id, p_version: match.basketball_version ?? 0, p_action: action, ...args })
    setSaving(false)
    if (error) return setActionError(error.message)
    window.dispatchEvent(new CustomEvent('athlonx-tournament-updated'))
    window.dispatchEvent(new CustomEvent('athlonx-tournament-updated'))
  }
  async function basketballPeriodAction() {
    if (!match.is_paused) return basketballAction('pause')
    if (match.match_phase !== 'extra_time' && secondsRef.current >= regularPeriodLimit) {
      return localScore === visitorScore ? basketballAction('overtime') : basketballAction('finish')
    }
    return basketballAction('start')
  }
  async function changeStatus(status: 'live' | 'finished') {
    if (!supabase || !canManage) return
    if (isBasketball && status === 'live') return basketballAction('start')
    setSaving(true)
    const { error } = await supabase.from('matches').update({ status, period: 'first_half', is_paused: status === 'finished', elapsed_seconds: secondsRef.current, started_at: status === 'live' ? new Date().toISOString() : match.started_at }).eq('id', match.id)
    setSaving(false)
    if (error) return setActionError(error.message)
    window.dispatchEvent(new CustomEvent('athlonx-tournament-updated'))
    window.dispatchEvent(new CustomEvent('athlonx-tournament-updated'))
  }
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
  async function togglePause() {
    if (!supabase || !canManage || match.status !== 'live') return
    const paused = !match.is_paused
    const { error } = await supabase.from('matches').update({ is_paused: paused, elapsed_seconds: secondsRef.current, started_at: paused ? match.started_at : new Date().toISOString() }).eq('id', match.id)
    if (error) return setActionError(error.message)
    window.dispatchEvent(new CustomEvent('athlonx-tournament-updated'))
    window.dispatchEvent(new CustomEvent('athlonx-tournament-updated'))
  }

  async function registerShootout() {
    if (!supabase || !canManage || !loadedRules?.penalty_shootout_allowed) return
    if (isFootball8 && (matchPhase !== 'penalty_shootout' || match.status !== 'live')) return
    if (!shootoutDraft) return
    const local = Number(shootoutDraft.local)
    const visitor = Number(shootoutDraft.visitor)
    if (!Number.isInteger(local) || !Number.isInteger(visitor) || local < 0 || visitor < 0 || local === visitor) {
      setActionError('La tanda debe tener marcadores enteros y un ganador.')
      return
    }
    const { error } = await supabase.from('matches').update({
      match_phase: 'penalty_shootout',
      shootout_local_score: local,
      shootout_visitor_score: visitor,
      status: 'finished',
      is_paused: true,
      finished_at: new Date().toISOString(),
    }).eq('id', match.id)
    if (error) return setActionError(error.message)
    window.dispatchEvent(new CustomEvent('athlonx-tournament-updated'))
    window.dispatchEvent(new CustomEvent('athlonx-tournament-updated'))
  }

  // Registra un tiro y deja que Supabase determine si ya existe un ganador.
  async function recordShootoutKick(
    teamId: string,
    result: 'goal' | 'miss',
  ) {
    if (!supabase || !canManage || !isFootball8) return
    if (matchPhase !== 'penalty_shootout' || match.status !== 'live') return

    setSaving(true)
    const { data, error } = await supabase.rpc(
      'register_football_shootout_kick',
      {
        p_match_id: match.id,
        p_team_id: teamId,
        p_result: result,
      },
    )
    setSaving(false)

    if (error) return setActionError(error.message)

    const { data: kickData, error: kickError } = await supabase
      .from('match_shootout_kicks')
      .select('id, round_number, team_id, result')
      .eq('match_id', match.id)
      .order('round_number', { ascending: true })
      .order('created_at', { ascending: true })
    if (kickError) return setActionError(kickError.message)

    setShootoutKicks((kickData || []) as ShootoutKick[])
    window.dispatchEvent(new CustomEvent('athlonx-tournament-updated'))

    const resultData = data as { finished?: boolean }
    if (resultData?.finished) window.dispatchEvent(new CustomEvent('athlonx-tournament-updated'))
  }
  async function recordEvent(
    teamId: string,
    playerId: string | null,
    eventType: 'try' | 'conversion' | 'penalty' | 'goal' | 'penalty_kick'
      | 'yellow_card' | 'red_card' | 'injured' | 'concussion'
      | 'basket_inside' | 'basket_outside' | 'basket_free_throw' | 'basket_foul',
    points: number,
  ) {
    if (!supabase || !canManage || match.status !== 'live') return
    if (isBasketball) return basketballAction('event', { p_team_id: teamId, p_event_type: eventType, p_player_id: playerId })
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    setSaving(true)
    const newEvent = { match_id: match.id, team_id: teamId, player_id: playerId, event_type: eventType, points }
    const { data: savedEvent, error } = await supabase
      .from('match_events')
      .insert({ ...newEvent, match_second: secondsRef.current, created_by: user.id })
      .select(
        'id, match_id, team_id, player_id, event_type, points, match_second, '
        + 'created_at, is_corrected, correction_reason, corrected_at'
      )
      .single()
    setSaving(false)
    if (error) return setActionError(error.message)
    if (isScoringEvent(eventType)) {
      const nextLocalScore = events
        .filter((event) => !event.is_corrected
          && event.team_id === match.local_team_id
          && isScoringEvent(event.event_type))
        .reduce((total, event) => total + (event.points || 0), 0)
        + (teamId === match.local_team_id ? points : 0)
      const nextVisitorScore = events
        .filter((event) => !event.is_corrected
          && event.team_id === match.visitor_team_id
          && isScoringEvent(event.event_type))
        .reduce((total, event) => total + (event.points || 0), 0)
        + (teamId === match.visitor_team_id ? points : 0)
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
      ? await supabase.rpc('basketball_match_action', { p_match_id: match.id, p_version: match.basketball_version ?? 0, p_action: 'correct', p_event_id: correctionEvent.id, p_reason: correctionReason.trim() })
      : await supabase.rpc('correct_match_scoring_event', { p_event_id: correctionEvent.id, p_reason: correctionReason.trim() })
    setSaving(false)

    if (error) return setActionError(error.message)

    const correctedAt = new Date().toISOString()
    setEvents((current) => current.map((event) => (
      event.id === correctionEvent.id
        ? {
            ...event,
            is_corrected: true,
            correction_reason: correctionReason.trim(),
            corrected_at: correctedAt,
          }
        : event
    )))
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
    const secondYellow = isFootball && type === 'yellow_card' && playerId
      ? footballNextYellowIsRed(events.filter((event) => !event.is_corrected), playerId)
      : false
    await recordEvent(teamId, playerId || null, type, 0)
    if (secondYellow) await recordEvent(teamId, playerId, 'red_card', 0)
    setCardDraft(null)
  }
  const status = match.match_phase === 'overtime' ? 'En prórroga' : match.match_phase === 'overtime_finished' ? 'Prórroga finalizada' : match.status === 'live' ? 'En vivo' : match.status === 'finished' ? 'Finalizado' : match.status === 'cancelled' ? 'Cancelado' : 'Programado'
  const activeEvents = events.filter((event) => !event.is_corrected)
  const points = activeEvents.reduce((total, event) => total + (event.points || 0), 0)
  const inOvertimeClock = match.match_phase === 'overtime' || isBasketball
  const regularSeconds = inOvertimeClock ? seconds : Math.min(seconds, periodLimit)
  const stoppageSeconds = inOvertimeClock ? 0 : Math.max(0, seconds - periodLimit)
  const timer = `${String(Math.floor(regularSeconds / 60)).padStart(2, '0')}:${String(regularSeconds % 60).padStart(2, '0')}`
  const stoppageTimer = `+${String(Math.floor(stoppageSeconds / 60)).padStart(2, '0')}:${String(stoppageSeconds % 60).padStart(2, '0')}`
  const periodLabel = isBasketball ? (String(match.period).startsWith('extra_') ? 'prórroga' : 'periodo') : String(match.period).startsWith('extra_') ? 'tiempo extra' : match.period === 'second_half' ? 'segundo tiempo' : 'primer tiempo'
  const firstHalfSummary = match.period === 'first_half' ? seconds : (match.first_half_seconds ?? 0)
  const firstHalfTimer = `${String(Math.floor(Math.min(firstHalfSummary, regularPeriodLimit) / 60)).padStart(2, '0')}:${String(Math.min(firstHalfSummary, regularPeriodLimit) % 60).padStart(2, '0')}`
  const firstHalfStoppage = `+${String(Math.floor(Math.max(0, firstHalfSummary - regularPeriodLimit) / 60)).padStart(2, '0')}:${String(Math.max(0, firstHalfSummary - regularPeriodLimit) % 60).padStart(2, '0')}`
  const secondHalfSummary = match.status === 'finished' || String(match.period).startsWith('extra_') ? (match.second_half_seconds ?? 0) : seconds
  const secondHalfTimer = `${String(Math.floor(Math.min(secondHalfSummary, regularPeriodLimit) / 60)).padStart(2, '0')}:${String(Math.min(secondHalfSummary, regularPeriodLimit) % 60).padStart(2, '0')}`
  const secondHalfStoppage = `+${String(Math.floor(Math.max(0, secondHalfSummary - regularPeriodLimit) / 60)).padStart(2, '0')}:${String(Math.max(0, secondHalfSummary - regularPeriodLimit) % 60).padStart(2, '0')}`
  const secondHalfLabel = match.period !== 'second_half' && !String(match.period).startsWith('extra_') ? 'Pendiente' : match.is_paused && match.period === 'second_half' && match.status !== 'finished' ? 'Pendiente' : `${secondHalfTimer}${secondHalfSummary > regularPeriodLimit ? ` ${secondHalfStoppage}` : ''}`
  const breakRemainingSeconds = Math.max(0, halftimeSeconds - breakElapsedSeconds)
  const breakTimer = `${String(Math.floor(breakRemainingSeconds / 60)).padStart(2, '0')}:${String(breakRemainingSeconds % 60).padStart(2, '0')}`
  const periodActionClass = match.is_paused && match.period === 'second_half' ? 'rounded-[5px] bg-[#b4ff45] px-4 py-3 text-sm font-bold text-[#07131e]' : 'rounded-[5px] border border-[#ff7d88] px-4 py-3 text-sm font-bold text-[#ffb0b7]'

  // Filtra únicamente los eventos de puntuación que todavía afectan el marcador.
  const scoringEvents = events.filter((event) => (
    !event.is_corrected &&
    isScoringEvent(event.event_type)
  ))

  // Identifica el equipo asociado a cada evento para mostrarlo en la corrección.
  function getEventTeamName(teamId: string) {
    return teamId === match.local_team_id
      ? match.local_team_name
      : match.visitor_team_name
  }

  const localScore = activeEvents
    .filter((event) => event.team_id === match.local_team_id
      && isScoringEvent(event.event_type))
    .reduce((total, event) => total + (event.points || 0), 0)
  const visitorScore = activeEvents
    .filter((event) => event.team_id === match.visitor_team_id
      && isScoringEvent(event.event_type))
    .reduce((total, event) => total + (event.points || 0), 0)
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
    return activeEvents.filter(
      (event) => event.team_id === teamId && event.event_type === eventType
    ).length
  }

  const isRugby = !isFootball && !isBasketball
  const sinBinSeconds = rugbySinBinSeconds(modalityCode)
  const live = match.status === 'live'
  const inShootout = isFootball8 && matchPhase === 'penalty_shootout'
  const canRecord = canManage && live && !inShootout && !(isBasketball && match.is_paused)
  const sides = [
    { id: match.local_team_id, name: match.local_team_name, logo: match.local_logo_url, score: localScore, role: 'Local' },
    { id: match.visitor_team_id, name: match.visitor_team_name, logo: match.visitor_logo_url, score: visitorScore, role: 'Visitante' },
  ]
  const rosterOf = (teamId: string) => rosters.filter((player) => player.team_id === teamId)
    .sort((left, right) => (left.shirt_number ?? 999) - (right.shirt_number ?? 999))
  const playerById = (playerId?: string | null) => rosters.find((player) => player.player_id === playerId)
  const playerLabel = (playerId?: string | null) => {
    const player = playerById(playerId)
    return player ? `${player.shirt_number != null ? `#${player.shirt_number} ` : ''}${player.full_name}` : ''
  }
  const activeSinBins = isRugby && live ? rugbyActiveSinBins(activeEvents, seconds, sinBinSeconds) : []
  const isSentOff = (playerId: string) => isFootball
    ? footballPlayerCards(activeEvents, playerId).sentOff
    : activeEvents.some((event) => event.player_id === playerId && event.event_type === 'red_card')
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
    ? [{ label: 'Dentro del arco', eventType: 'basket_inside' as const, points: 1 }, { label: 'Fuera del arco', eventType: 'basket_outside' as const, points: 2 }, { label: 'Tiro libre', eventType: 'basket_free_throw' as const, points: 1 }, { label: 'Falta', eventType: 'basket_foul' as const, points: 0 }]
    : isFootball
    ? [{ label: 'Gol', eventType: 'goal' as const, points: 1 }, { label: 'Gol de penal', eventType: 'penalty_kick' as const, points: 1 }]
    : [{ label: 'Try', eventType: 'try' as const, points: 5 }, { label: 'Conversión', eventType: 'conversion' as const, points: 2 }]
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
    return ordered.map((event) => {
      if (!event.is_corrected && isScoringEvent(event.event_type)) {
        if (event.team_id === match.local_team_id) local += event.points || 0
        if (event.team_id === match.visitor_team_id) visitor += event.points || 0
      }
      return { event, score: `${local} – ${visitor}` }
    }).reverse()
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
  const basketballPeriodText = !match.is_paused ? 'Pausar reloj' : match.match_phase !== 'extra_time' && seconds >= regularPeriodLimit ? (localScore === visitorScore ? 'Preparar prórroga' : 'Finalizar partido') : 'Reanudar reloj'
  const periodActionText = isBasketball ? basketballPeriodText : periodActionLabel(match.period, match.is_paused)

  function openCard(teamId: string, type: NonNullable<typeof cardDraft>['type']) {
    setPendingScoreAction(null)
    setCardDraft({ teamId, type, playerId: selectedPlayers[teamId] || '' })
  }

  function cardPanel(teamId: string, teamName: string) {
    if (!cardDraft || cardDraft.teamId !== teamId) return null
    const yellow = cardDraft.type === 'yellow_card'
    const red = cardDraft.type === 'red_card'
    const players = rosterOf(teamId)
    const chosen = cardDraft.playerId
    const secondYellow = yellow && isFootball && chosen ? footballNextYellowIsRed(activeEvents, chosen) : false
    const title = yellow ? 'Tarjeta amarilla' : red ? 'Tarjeta roja' : cardDraft.type === 'injured' ? 'Jugador lesionado' : 'Conmoción cerebral'
    const confirmLabel = yellow ? (secondYellow ? 'Mostrar amarilla y roja' : 'Mostrar amarilla') : red ? 'Mostrar roja' : 'Registrar'
    const note = yellow
      ? isRugby
        ? `Expulsión temporal de ${sinBinSeconds / 60} minutos. ${teamName} juega con uno menos hasta que vuelva.`
        : secondYellow ? 'Es su segunda amarilla: también se registra la roja y queda expulsado.' : 'Si recibe una segunda amarilla, queda expulsado.'
      : red
        ? 'Expulsión definitiva: no puede volver a este partido.'
        : cardDraft.type === 'concussion'
          ? 'Sale del campo para la evaluación médica (HIA) y queda registrado en su ficha.'
          : 'Queda registrado en la ficha del jugador.'
    return <div role="group" aria-label={`${title} para ${teamName}`} className={cx(
      'ax-drop-in space-y-3 rounded-[14px] border p-3.5',
      yellow ? 'border-[var(--ax-card-yellow-line)] bg-[var(--ax-card-yellow-soft)]' : red ? 'border-[var(--ax-danger-line)] bg-[var(--ax-danger-soft)]' : 'border-[var(--ax-line-strong)] bg-[var(--ax-surface-sunken)]',
    )}>
      <div className="flex items-start gap-2.5">
        {yellow || red
          ? <span aria-hidden="true" className={cx('mt-0.5 h-[18px] w-[13px] shrink-0 rounded-[3px] shadow-sm', yellow ? 'bg-[var(--ax-card-yellow)]' : 'bg-[var(--ax-card-red)]')} />
          : cardDraft.type === 'injured' ? <HeartPulse size={18} aria-hidden="true" className="mt-0.5 shrink-0 text-[var(--ax-danger-text)]" /> : <Brain size={18} aria-hidden="true" className="mt-0.5 shrink-0 text-[var(--ax-text-secondary)]" />}
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-[var(--ax-text)]">{title}</p>
          <p className="text-xs text-[var(--ax-muted)]">Minuto {minuteOf(seconds)} · {periodLabel}</p>
        </div>
        <button type="button" onClick={() => setCardDraft(null)} aria-label="Cerrar" className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[var(--ax-muted)] hover:bg-[var(--ax-hover)] hover:text-[var(--ax-text)]"><X size={15} /></button>
      </div>
      <div>
        <FieldLabel>¿A qué jugador?</FieldLabel>
        {players.length ? <div role="radiogroup" aria-label="Jugador" className="grid max-h-60 gap-1.5 overflow-y-auto">
          {players.map((player) => {
            const out = isSentOff(player.player_id)
            const yellows = yellowCount(player.player_id)
            const binned = activeSinBins.find((bin) => bin.player_id === player.player_id)
            const selected = chosen === player.player_id
            return <button key={player.player_id} type="button" role="radio" aria-checked={selected} disabled={out && (yellow || red)} onClick={() => setCardDraft({ ...cardDraft, playerId: player.player_id })} className={cx(
              'flex min-h-11 cursor-pointer items-center gap-2.5 rounded-[10px] border px-2.5 py-1.5 text-left transition-[background-color,border-color] duration-150 disabled:cursor-not-allowed disabled:opacity-45',
              selected ? 'border-[var(--ax-text)] bg-[var(--ax-surface)]' : 'border-transparent bg-[var(--ax-surface)]/60 hover:border-[var(--ax-line-strong)]',
            )}>
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--ax-surface-raised)] text-xs font-bold tabular-nums text-[var(--ax-text)]">{player.shirt_number ?? '–'}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] font-semibold text-[var(--ax-text)]">{player.full_name}</span>
                {(out || yellows > 0 || binned) && <span className="block truncate text-[11px] text-[var(--ax-muted)]">{out ? 'Expulsado' : binned ? `Fuera · vuelve en ${formatSeconds(binned.remaining)}` : `${yellows} amarilla${yellows === 1 ? '' : 's'}`}</span>}
              </span>
              {yellows > 0 && !out && <span aria-hidden="true" className="h-3.5 w-2.5 shrink-0 rounded-[2px] bg-[var(--ax-card-yellow)]" />}
              {out && <span aria-hidden="true" className="h-3.5 w-2.5 shrink-0 rounded-[2px] bg-[var(--ax-card-red)]" />}
            </button>
          })}
        </div> : <p className="rounded-[10px] bg-[var(--ax-surface)] px-3 py-2.5 text-[13px] text-[var(--ax-muted)]">La plantilla no tiene jugadores. Se registra para el equipo.</p>}
      </div>
      <p className={cx('text-xs leading-[18px]', secondYellow ? 'font-semibold text-[var(--ax-danger-text)]' : 'text-[var(--ax-text-secondary)]')}>{note}</p>
      <div className="flex justify-end gap-2">
        <Button size="sm" variant="ghost" onClick={() => setCardDraft(null)}>Cancelar</Button>
        <button type="button" disabled={saving || (players.length > 0 && !chosen)} onClick={() => void confirmCard()} className={cx(
          buttonClass('primary', 'sm'),
          yellow && 'bg-[var(--ax-card-yellow)] text-[#1b1400]',
          red && 'bg-[var(--ax-card-red)] text-white',
        )}>{saving ? 'Guardando…' : confirmLabel}</button>
      </div>
    </div>
  }

  function actionCard(side: (typeof sides)[number], index: number) {
    const players = rosterOf(side.id)
    const pending = pendingScoreAction?.teamId === side.id ? pendingScoreAction : null
    return <div key={side.id} className={cx(index === 0 ? (mobileTeam === 'local' ? '' : 'hidden lg:block') : (mobileTeam === 'visitor' ? '' : 'hidden lg:block'), 'min-w-0')}>
      <Card labelledBy={`actions-${side.id}`} className="h-full">
        <CardHeader id={`actions-${side.id}`} title={side.name} subtitle="Registrar una acción" />
        <div className="mt-4 space-y-3">
          <Select label="Jugador" value={selectedPlayers[side.id] || ''} onChange={(value) => setSelectedPlayers((current) => ({ ...current, [side.id]: value }))} placeholder="Evento del equipo" options={[{ value: '', label: 'Evento del equipo' }, ...players.map((player) => ({ value: player.player_id, label: `${player.shirt_number != null ? `#${player.shirt_number} ` : ''}${player.full_name}` }))]} />
          <div className={cx('grid gap-2', scoreButtons.length === 3 ? 'grid-cols-3' : 'grid-cols-2')}>
            {scoreButtons.map((button, buttonIndex) => <button key={button.eventType} type="button" disabled={saving} onClick={() => { setCardDraft(null); setPendingScoreAction({ teamId: side.id, playerId: selectedPlayers[side.id] || null, label: button.label, eventType: button.eventType, points: button.points }) }} className={cx(
              'flex min-h-14 cursor-pointer flex-col items-center justify-center rounded-[12px] px-2 py-2 text-center transition-[background-color,border-color,transform] duration-150 active:scale-[.97] disabled:cursor-not-allowed disabled:opacity-50',
              buttonIndex === 0 ? 'bg-[var(--ax-accent)] text-[var(--ax-on-accent)] hover:brightness-[1.05]' : 'border border-[var(--ax-line-strong)] bg-[var(--ax-surface-raised)] text-[var(--ax-text)] hover:border-[var(--ax-accent-text)]',
            )}>
              <span className="text-[13px] font-semibold leading-4">{button.label}</span>
              <span className="font-display text-xl leading-6">+{button.points}</span>
            </button>)}
          </div>
          {pending && <div role="group" aria-label="Confirmar anotación" className="ax-drop-in flex flex-wrap items-center gap-2 rounded-[12px] border border-[var(--ax-accent-line)] bg-[var(--ax-accent-soft)] p-2.5 pl-3">
            <p className="min-w-0 flex-1 text-[13px] text-[var(--ax-text)]"><span className="font-semibold">{pending.label} +{pending.points}</span>{pending.playerId ? ` · ${playerLabel(pending.playerId)}` : ` · ${side.name}`}</p>
            <Button size="sm" variant="ghost" onClick={() => setPendingScoreAction(null)}>Cancelar</Button>
            <Button size="sm" variant="primary" disabled={saving} onClick={confirmScoreAction}>Confirmar</Button>
          </div>}
          {cardDraft?.teamId === side.id ? cardPanel(side.id, side.name) : isBasketball ? null : <div className="grid grid-cols-2 gap-2">
            {disciplineButtons.map((button) => <button key={button.type} type="button" disabled={saving} onClick={() => openCard(side.id, button.type)} className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-[10px] border border-[var(--ax-line-strong)] px-2 text-[13px] font-semibold text-[var(--ax-text)] transition-colors duration-150 hover:bg-[var(--ax-hover)] disabled:cursor-not-allowed disabled:opacity-50">
              {button.type === 'yellow_card' && <span aria-hidden="true" className="h-3.5 w-2.5 rounded-[2px] bg-[var(--ax-card-yellow)]" />}
              {button.type === 'red_card' && <span aria-hidden="true" className="h-3.5 w-2.5 rounded-[2px] bg-[var(--ax-card-red)]" />}
              {button.type === 'injured' && <HeartPulse size={15} aria-hidden="true" className="text-[var(--ax-danger-text)]" />}
              {button.type === 'concussion' && <Brain size={15} aria-hidden="true" className="text-[var(--ax-text-secondary)]" />}
              {button.label}
            </button>)}
          </div>}
        </div>
      </Card>
    </div>
  }

  const eventTile = (event: MatchEvent) => {
    const base = 'flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold'
    if (event.is_corrected) return <span className={cx(base, 'bg-[var(--ax-danger-soft)] text-[var(--ax-danger-text)]')}><X size={13} /></span>
    if (event.event_type === 'yellow_card') return <span className={cx(base, 'bg-[var(--ax-card-yellow-soft)]')}><span className="h-3.5 w-2.5 rounded-[2px] bg-[var(--ax-card-yellow)]" /></span>
    if (event.event_type === 'red_card') return <span className={cx(base, 'bg-[var(--ax-danger-soft)]')}><span className="h-3.5 w-2.5 rounded-[2px] bg-[var(--ax-card-red)]" /></span>
    if (event.event_type === 'injured') return <span className={cx(base, 'bg-[var(--ax-danger-soft)] text-[var(--ax-danger-text)]')}><HeartPulse size={14} /></span>
    if (event.event_type === 'concussion') return <span className={cx(base, 'bg-[var(--ax-surface-raised)] text-[var(--ax-text-secondary)]')}><Brain size={14} /></span>
    return <span className={cx(base, 'bg-[var(--ax-accent-soft)] text-[var(--ax-accent-text)]')}>+{event.points}</span>
  }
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
