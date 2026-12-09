'use client'

import { useEffect, useState } from 'react'
import { isFootballBracketSize } from '../../../../../../lib/football-knockout'
import { supabase } from '../../../../../../lib/supabase'

// Estado, carga y efectos del torneo. Devuelve todo lo que declara el bloque.
export function useCourtCountSettings(tournamentId: string, footballKnockout = false) {
  const [count, setCount] = useState('1')
  const [savedCount, setSavedCount] = useState('1')
  const [maxTeams, setMaxTeams] = useState(footballKnockout ? '16' : '14')
  const [savedMaxTeams, setSavedMaxTeams] = useState(footballKnockout ? '16' : '14')
  const [halfDuration, setHalfDuration] = useState('20')
  const [savedHalfDuration, setSavedHalfDuration] = useState('20')
  const [halftimeDuration, setHalftimeDuration] = useState('5')
  const [savedHalftimeDuration, setSavedHalftimeDuration] = useState('5')
  const [editing, setEditing] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    let active = true
    async function loadSettings() {
      if (!supabase) return
      const { data } = await supabase
        .from('tournament_competition_settings')
        .select('courts_count, max_teams, half_duration_minutes, halftime_duration_minutes')
        .eq('tournament_id', tournamentId)
        .maybeSingle()
      if (active && data) {
        setCount(String(data.courts_count || 1))
        setSavedCount(String(data.courts_count || 1))
        setMaxTeams(String(data.max_teams || (footballKnockout ? 16 : 14)))
        setSavedMaxTeams(String(data.max_teams || (footballKnockout ? 16 : 14)))
        setHalfDuration(String(data.half_duration_minutes || 20))
        setSavedHalfDuration(String(data.half_duration_minutes || 20))
        setHalftimeDuration(String(data.halftime_duration_minutes || 5))
        setSavedHalftimeDuration(String(data.halftime_duration_minutes || 5))
      }
    }
    void loadSettings()
    return () => {
      active = false
    }
  }, [tournamentId])

  async function saveSettings() {
    if (!supabase) return
    const parsedMaxTeams = Number(maxTeams)
    const parsedHalfDuration = Number(halfDuration)
    const parsedHalftimeDuration = Number(halftimeDuration)
    if (footballKnockout && !isFootballBracketSize(parsedMaxTeams)) {
      return setMessage('La eliminación directa admite 2, 4, 8, 16, 32 o 64 equipos.')
    }
    if (!Number.isInteger(parsedMaxTeams) || parsedMaxTeams < 2) {
      setMessage('El máximo de equipos debe ser un número entero mayor o igual a 2.')
      return
    }
    if (!Number.isInteger(parsedHalfDuration) || parsedHalfDuration < 1 || parsedHalfDuration > 120) {
      setMessage('La duración de cada tiempo debe estar entre 1 y 120 minutos.')
      return
    }
    if (!Number.isInteger(parsedHalftimeDuration) || parsedHalftimeDuration < 0 || parsedHalftimeDuration > 60) {
      setMessage('El descanso debe estar entre 0 y 60 minutos.')
      return
    }
    setSaving(true)
    const { data: current } = await supabase.from('tournament_competition_settings').select('competition_format, modality_rules_id').eq('tournament_id', tournamentId).maybeSingle()
    const { error } = await supabase.from('tournament_competition_settings').upsert(
      {
        tournament_id: tournamentId,
        competition_format: current?.competition_format || (footballKnockout ? 'knockout' : 'quick_league'),
        courts_count: Number(count),
        modality_rules_id: current?.modality_rules_id || null,
        max_teams: parsedMaxTeams,
        half_duration_minutes: parsedHalfDuration,
        halftime_duration_minutes: parsedHalftimeDuration,
        interval_between_matches_minutes: 10,
      },
      { onConflict: 'tournament_id' }
    )
    if (!error) {
      setSavedCount(count)
      setSavedMaxTeams(maxTeams)
      setSavedHalfDuration(halfDuration)
      setSavedHalftimeDuration(halftimeDuration)
      setEditing(false)
      setConfirming(false)
    }
    setMessage(error ? error.message : 'Configuración del torneo guardada.')
    setSaving(false)
  }

  return {
    count,
    setCount,
    savedCount,
    setSavedCount,
    maxTeams,
    setMaxTeams,
    savedMaxTeams,
    setSavedMaxTeams,
    halfDuration,
    setHalfDuration,
    savedHalfDuration,
    setSavedHalfDuration,
    halftimeDuration,
    setHalftimeDuration,
    savedHalftimeDuration,
    setSavedHalftimeDuration,
    editing,
    setEditing,
    confirming,
    setConfirming,
    saving,
    setSaving,
    message,
    setMessage,
    saveSettings,
  }
}
