'use client'

import { useMemo, useState } from 'react'
import { BracketMatch, ManualPairing, Match, MatchEvent, Stage, Team } from '../../types'
import { createManualPairings } from '../../utils'

// Estado y valores derivados de legacy-tournament-knockout-bracket.
export function useLegacytournamentknockoutbracketState({
  tournamentId,
  teams,
  matches,
  events,
  canManage,
  footballKnockout = false,
  discipline,
  generationMode: forcedMode,
}: {
  tournamentId: string
  teams: Team[]
  matches: Match[]
  events: MatchEvent[]
  canManage: boolean
  footballKnockout?: boolean
  discipline?: string
  // Lo fija el Generador; sin este valor la llave muestra su propio selector.
  generationMode?: 'automatic' | 'manual'
}) {
  const [stages, setStages] = useState<Stage[]>([])
  const [bracketMatches, setBracketMatches] = useState<BracketMatch[]>([])
  const [selectedDivision, setSelectedDivision] = useState(teams[0]?.division_id || '')
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [internalMode, setGenerationMode] = useState<'automatic' | 'manual'>('automatic')
  const generationMode = forcedMode ?? internalMode
  const isBasketball = discipline === 'baloncesto'
  const [manualPairings, setManualPairings] = useState<ManualPairing[]>(() => createManualPairings())
  // Equipos de la llave: baloncesto 3x3 siempre 16; el fútbol lo toma de la configuración del torneo.
  const [bracketSize, setBracketSize] = useState(16)
  const [courtsCount, setCourtsCount] = useState(1)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const divisions = useMemo(() => Array.from(new Map(teams.map((team) => [team.division_id, team.division_name]))), [teams])
  const teamById = useMemo(() => new Map(teams.map((team) => [team.id, team])), [teams])
  return {
    tournamentId,
    teams,
    matches,
    events,
    canManage,
    footballKnockout,
    discipline,
    forcedMode,
    stages,
    setStages,
    bracketMatches,
    setBracketMatches,
    selectedDivision,
    setSelectedDivision,
    loading,
    setLoading,
    message,
    setMessage,
    internalMode,
    setGenerationMode,
    generationMode,
    isBasketball,
    manualPairings,
    setManualPairings,
    courtsCount,
    setCourtsCount,
    bracketSize,
    setBracketSize,
    confirmDelete,
    setConfirmDelete,
    deleting,
    setDeleting,
    divisions,
    teamById,
  }
}
