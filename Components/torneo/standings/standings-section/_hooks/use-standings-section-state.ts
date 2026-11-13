'use client'

import { useRef, useState } from 'react'
import { PrintOptions } from '../../../../../lib/standings-print'
import { AdjustmentHistory, PdfDesign, StandingAdjustment, StandingsMatch, StandingsTeam, StandingsTournament } from '../../types'

// Estado y valores derivados de standings-section.
export function useStandingssectionState({
  tournament,
  teams,
  matches,
  playoffMatches = [],
  zoneSize,
}: {
  tournament: StandingsTournament
  teams: StandingsTeam[]
  matches: StandingsMatch[]
  playoffMatches?: StandingsMatch[]
  zoneSize?: number
}) {
  const [selectedDivisionId, setSelectedDivisionId] = useState(teams[0]?.division_id || '')
  const [isOwner, setIsOwner] = useState(false)
  const [adjustments, setAdjustments] = useState<StandingAdjustment[]>([])
  const [adjustmentHistory, setAdjustmentHistory] = useState<AdjustmentHistory[]>([])
  const [tiebreakers, setTiebreakers] = useState<string[]>([])
  const [qualifyingTeams, setQualifyingTeams] = useState(4)
  const [pointValues, setPointValues] = useState<{ win: number; draw: number; loss: number } | null>(null)
  const [organizationLogo, setOrganizationLogo] = useState<string | null>(null)
  const [panel, setPanel] = useState<'pdf' | 'adjust' | null>(null)
  const [draftAdjustments, setDraftAdjustments] = useState<Record<string, number>>({})
  const [reason, setReason] = useState('')
  const [password, setPassword] = useState('')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ tone: 'success' | 'warning'; text: string } | null>(null)
  const [pdfScopeChoice, setPdfScope] = useState<'current' | 'all'>('all')
  const [pdfDesign, setPdfDesign] = useState<PdfDesign>('oficial')
  const [pdfOptions, setPdfOptions] = useState<PrintOptions>({ recent: true, notes: true, zone: true, next: false })
  const [generating, setGenerating] = useState(false)
  const historyRef = useRef<HTMLDivElement>(null)
  const isFootball = tournament.discipline?.code === 'futbol'
  const divisions = Array.from(new Map(teams.map((team) => [team.division_id, team.division_name])).entries())
  const zone = zoneSize ?? (isFootball ? qualifyingTeams : 0)
  const pdfScope = divisions.length > 1 ? pdfScopeChoice : 'current'
  return {
    tournament,
    teams,
    matches,
    playoffMatches,
    zoneSize,
    selectedDivisionId,
    setSelectedDivisionId,
    isOwner,
    setIsOwner,
    adjustments,
    setAdjustments,
    adjustmentHistory,
    setAdjustmentHistory,
    tiebreakers,
    setTiebreakers,
    qualifyingTeams,
    setQualifyingTeams,
    pointValues,
    setPointValues,
    organizationLogo,
    setOrganizationLogo,
    panel,
    setPanel,
    draftAdjustments,
    setDraftAdjustments,
    reason,
    setReason,
    password,
    setPassword,
    saving,
    setSaving,
    message,
    setMessage,
    pdfScopeChoice,
    setPdfScope,
    pdfDesign,
    setPdfDesign,
    pdfOptions,
    setPdfOptions,
    generating,
    setGenerating,
    historyRef,
    isFootball,
    divisions,
    zone,
    pdfScope,
  }
}
