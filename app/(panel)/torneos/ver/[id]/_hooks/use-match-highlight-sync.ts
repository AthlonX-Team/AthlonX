import type { useMatchHighlightState } from './use-match-highlight-state'
import { useEffect } from 'react'
import { isHalftime } from '../../../../../../lib/match-clock'
import { isFootballBracketModality, isFootballDecisiveMatch, isFootballTiebreakMode } from '../../../../../../lib/football-knockout'
import { supabase } from '../../../../../../lib/supabase'
import { MatchRules, ShootoutKick } from '../_lib/types'

// Efectos del partido destacado: sincronizan props con el estado y el reloj.
export function useMatchHighlightSync(estado: ReturnType<typeof useMatchHighlightState>) {
  const {
    match,
    initialEvents,
    corrections,
    rules,
    setSeconds,
    setLoadedRules,
    setIsFootball,
    setIsFootballKnockout,
    setDisciplineCode,
    setBasketballTimes,
    setCompetitionTimes,
    setMatchPhase,
    setShootoutScore,
    setShootoutKicks,
    setShowShootout,
    setBreakElapsedSeconds,
    setEvents,
    setEventCorrections,
    setModalityCode,
    secondsRef,
    halftimeSeconds,
    isHalftime,
  } = estado
  useEffect(() => {
    let active = true
    if (!supabase)
      return () => {
        active = false
      }
    void (async () => {
      setLoadedRules(null)
      setIsFootballKnockout(false)
      setDisciplineCode('')
      setCompetitionTimes({})
      setMatchPhase('regular')
      setShootoutScore(null)
      setShootoutKicks([])
      setShowShootout(false)
      const { data } = await supabase.from('matches').select('match_phase, shootout_local_score, shootout_visitor_score, fixtures!inner(tournament_id)').eq('id', match.id).maybeSingle()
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
      const { data: tournament } = await supabase.from('tournaments').select('modality_id, discipline_id').eq('id', tournamentId).maybeSingle()
      if (tournament?.discipline_id) {
        const { data: discipline } = await supabase.from('disciplines').select('code').eq('id', tournament.discipline_id).maybeSingle()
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
      const [{ data: modalityRules }, { data: modality }, { data: settings }, { data: fixture }] = await Promise.all([
        supabase
          .from('sport_modality_rules')
          .select('half_duration_minutes, extra_time_allowed, extra_time_half_minutes, penalty_shootout_allowed, draws_allowed')
          .eq('modality_id', tournament.modality_id)
          .maybeSingle(),
        supabase.from('sport_modalities').select('code').eq('id', tournament.modality_id).maybeSingle(),
        supabase
          .from('tournament_competition_settings')
          .select('half_duration_minutes, halftime_duration_minutes, competition_format, tiebreak_mode, extra_half_minutes, extra_halftime_minutes')
          .eq('tournament_id', tournamentId)
          .maybeSingle(),
        // La etapa de la fecha dice si el partido es de liga (se puede empatar) o de fase final.
        supabase.from('fixtures').select('stage').eq('id', match.fixture_id).maybeSingle(),
      ])
      if (active) {
        // Fútbol 5 y 8 por llave: no hay empates y el desempate (tiempo extra o penales) lo define el torneo.
        const footballKnockout = isFootballBracketModality(modality?.code)
        const decisive = isFootballDecisiveMatch(settings?.competition_format, fixture?.stage)
        setIsFootballKnockout(footballKnockout)
        setModalityCode(modality?.code || '')
        setCompetitionTimes({
          half: settings?.half_duration_minutes,
          halftime: settings?.halftime_duration_minutes,
          tiebreak: isFootballTiebreakMode(settings?.tiebreak_mode) ? settings.tiebreak_mode : 'extra_time',
          extraHalf: settings?.extra_half_minutes,
          extraHalftime: settings?.extra_halftime_minutes,
          decisive,
        })
        setLoadedRules(
          modalityRules
            ? ({
                ...modalityRules,
                half_duration_minutes: settings?.half_duration_minutes ?? modalityRules.half_duration_minutes,
                halftime_duration_minutes: settings?.halftime_duration_minutes ?? 5,
                draws_allowed: footballKnockout && decisive ? false : modalityRules.draws_allowed,
              } as MatchRules)
            : null
        )
      }
    })()
    return () => {
      active = false
    }
  }, [match.id, rules])
  useEffect(() => {
    const initialSeconds = match.elapsed_seconds || 0
    secondsRef.current = initialSeconds
    setSeconds(initialSeconds)
  }, [match.id, match.elapsed_seconds])
  useEffect(() => {
    setEvents(initialEvents)
  }, [initialEvents, match.id])
  useEffect(() => {
    setEventCorrections(corrections)
  }, [corrections, match.id])
  useEffect(() => {
    if (match.status !== 'live' || match.is_paused) return
    const inOvertime = match.match_phase === 'overtime' && Boolean(match.overtime_started_at)
    const startedAt = inOvertime ? new Date(match.overtime_started_at as string).getTime() : match.started_at ? new Date(match.started_at).getTime() : Date.now()
    const baseSeconds = inOvertime ? 0 : match.elapsed_seconds || 0
    const updateClock = () => {
      const nextSeconds = baseSeconds + Math.max(0, Math.floor((Date.now() - startedAt) / 1000))
      secondsRef.current = nextSeconds
      setSeconds(nextSeconds)
    }
    updateClock()
    const timer = window.setInterval(updateClock, 1000)
    return () => window.clearInterval(timer)
  }, [match.id, match.status, match.is_paused, match.started_at, match.elapsed_seconds, match.match_phase, match.overtime_started_at])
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
}
