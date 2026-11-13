'use client'

import { useState, useEffect, useRef } from 'react'
import { supabase } from '../../../lib/supabase'
import { OvertimePanelProps } from '../types'

// Estado, reloj y acciones de la prórroga (muerte subida) de un partido empatado.
export function useRugbyOvertime({ match, localTeam, visitorTeam, onOvertimeStarted, onOvertimeFinished, pending = false }: OvertimePanelProps) {
  const [step, setStep] = useState<'check' | 'input' | 'finished'>('check')
  const [overtimeMinutes, setOvertimeMinutes] = useState(match.overtime_minutes ?? 5)
  const [now, setNow] = useState(Date.now())
  const [message, setMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const clockRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const isTied = match.local_score === match.visitor_score
  const isInOvertime = match.match_phase === 'overtime'
  const isOvertimeFinished = match.match_phase === 'overtime_finished'
  const localWins = match.local_score > match.visitor_score
  const winnerId = localWins ? match.local_team_id : match.visitor_team_id
  const winnerName = localWins ? localTeam?.name : visitorTeam?.name

  let overtimeElapsed = 0
  if (isInOvertime && match.overtime_started_at) {
    const startTime = new Date(match.overtime_started_at).getTime()
    overtimeElapsed = Math.floor((now - startTime) / 1000)
  }
  const limitSeconds = (match.overtime_minutes ?? 0) * 60
  const timeUp = isInOvertime && isTied && limitSeconds > 0 && overtimeElapsed >= limitSeconds

  useEffect(() => {
    if (isOvertimeFinished) {
      setStep('finished')
    } else if (isTied && match.status === 'finished') {
      setStep('check')
    }
  }, [isTied, isOvertimeFinished, match.status])

  useEffect(() => {
    if (isInOvertime) {
      clockRef.current = window.setInterval(() => setNow(Date.now()), 1000) as unknown as ReturnType<typeof setInterval>
      return () => {
        if (clockRef.current) window.clearInterval(clockRef.current as unknown as number)
      }
    }
  }, [isInOvertime])

  async function handleStartOvertime() {
    if (overtimeMinutes < 1 || overtimeMinutes > 60) {
      setMessage('La prórroga debe ser entre 1 y 60 minutos.')
      return
    }
    setIsLoading(true)
    setMessage('')
    try {
      const { error } = await supabase.rpc('start_rugby_overtime', {
        p_match_id: match.id,
        p_overtime_minutes: overtimeMinutes,
      })
      if (error) throw error
      if (onOvertimeStarted) {
        await onOvertimeStarted()
      }
    } catch (e) {
      setMessage((e as Error).message || 'No se pudo iniciar la prórroga.')
    } finally {
      setIsLoading(false)
    }
  }

  async function handleFinishOvertime() {
    if (!winnerId) return
    setIsLoading(true)
    setMessage('')
    try {
      const { error } = await supabase.rpc('finish_rugby_overtime', {
        p_match_id: match.id,
        p_winner_team_id: winnerId,
      })
      if (error) throw error
      setStep('finished')
      if (onOvertimeFinished) {
        await onOvertimeFinished()
      }
    } catch (e) {
      setMessage((e as Error).message || 'No se pudo finalizar la prórroga.')
    } finally {
      setIsLoading(false)
    }
  }

  return {
    match,
    localTeam,
    visitorTeam,
    pending,
    step,
    setStep,
    overtimeMinutes,
    setOvertimeMinutes,
    message,
    setMessage,
    isLoading,
    isTied,
    isInOvertime,
    isOvertimeFinished,
    localWins,
    winnerId,
    winnerName,
    timeUp,
    handleStartOvertime,
    handleFinishOvertime,
  }
}

export type RugbyOvertimeVm = ReturnType<typeof useRugbyOvertime>
