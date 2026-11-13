import { useEffect } from 'react'
import type { MatchesVm } from './matches-vm'
import { supabase } from '../../../../../lib/supabase'
import { emptyEventStats, secondsForMatch, secondsFromMatch } from '../_components/utils'

// Efectos de la pestaña de partidos: selección, cronómetro y sincronización con la base de datos.
import { useMatchDetailSync } from './use-matches-detail-sync'

export function useMatchesSync(vm: MatchesVm) {
  const {
    away,
    awayTeamId,
    canManage,
    home,
    homeTeamId,
    isPaused,
    matchId,
    matches,
    period,
    players,
    refreshMatchDetails,
    running,
    seconds,
    secondsRef,
    selectedMatch,
    selectedMatchId,
    setChangeInId,
    setConfirmation,
    setEventRows,
    setEvents,
    setIndicatorType,
    setIsPaused,
    setMatchPlayers,
    setMatchStatus,
    setPeriod,
    setRunning,
    setScores,
    setSeconds,
    setSelectedMatchId,
    setSelectedPlayerId,
    setSubstitutions,
    setSyncError,
  } = vm
  useEffect(() => {
    if (!matches.some((item) => item.id === selectedMatchId)) {
      setSelectedMatchId(matches[0]?.id ?? '')
    }
  }, [matches, selectedMatchId])
  useMatchDetailSync(vm)
  useEffect(() => {
    if (!running) return
    const timer = window.setInterval(() => {
      setSeconds((value) => value + 1)
    }, 1000)
    return () => window.clearInterval(timer)
  }, [running])
  useEffect(() => {
    secondsRef.current = seconds
  }, [seconds])
  useEffect(() => {
    if (!canManage || !supabase || !matchId || !running) return
    const heartbeat = window.setInterval(async () => {
      const checkpoint = new Date().toISOString()
      const { error } = await supabase
        .from('matches')
        .update({
          status: 'live',
          is_paused: false,
          elapsed_seconds: secondsRef.current,
          started_at: checkpoint,
        })
        .eq('id', matchId)
      if (error) setSyncError(error.message)
    }, 5000)
    return () => window.clearInterval(heartbeat)
  }, [canManage, matchId, running])
}
