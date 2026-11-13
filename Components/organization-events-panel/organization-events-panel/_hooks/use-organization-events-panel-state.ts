'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { footballEight } from '../../../../lib/football-eight'
import { Discipline, Modality, ModalityRule } from '../../types'

// Estado y valores derivados de organization-events-panel.
export function useOrganizationeventspanelState({
  organizationId,
  sourceTeamId,
  disciplines,
  onCreated,
  onClose,
}: {
  organizationId?: string
  sourceTeamId?: string
  disciplines: Discipline[]
  onCreated?: () => void
  onClose?: () => void
}) {
  const router = useRouter()
  const [selectedEvent, setSelectedEvent] = useState('torneo')
  const [name, setName] = useState('')
  const [disciplineId, setDisciplineId] = useState('')
  const [modalities, setModalities] = useState<Modality[]>([])
  const [modalityError, setModalityError] = useState('')
  const [rulesError, setRulesError] = useState('')
  const [modalityId, setModalityId] = useState('')
  const [modalityRules, setModalityRules] = useState<ModalityRule[]>([])
  const [competitionFormat, setCompetitionFormat] = useState('quick_league')
  const [courtsCount, setCourtsCount] = useState('1')
  const [legs, setLegs] = useState('1')
  const [playoffTeams, setPlayoffTeams] = useState('4')
  const [maxTeams, setMaxTeams] = useState(String(footballEight.maxTeams))
  const [maxRosterSize, setMaxRosterSize] = useState('12')
  const [halfDuration, setHalfDuration] = useState('')
  const [halftimeDuration, setHalftimeDuration] = useState('')
  const [intervalDuration, setIntervalDuration] = useState('')
  const [overtimeDuration, setOvertimeDuration] = useState('')
  const [opensAt, setOpensAt] = useState('08:00')
  const [closesAt, setClosesAt] = useState('17:00')
  const [location, setLocation] = useState('')
  const [startDate, setStartDate] = useState('')
  const [message, setMessage] = useState('')
  const [createdTournament, setCreatedTournament] = useState<{ id: string; slug: string } | null>(null)
  const [loading, setLoading] = useState(false)
  return {
    organizationId,
    sourceTeamId,
    disciplines,
    onCreated,
    onClose,
    router,
    selectedEvent,
    setSelectedEvent,
    name,
    setName,
    disciplineId,
    setDisciplineId,
    modalities,
    setModalities,
    modalityError,
    setModalityError,
    rulesError,
    setRulesError,
    modalityId,
    setModalityId,
    modalityRules,
    setModalityRules,
    competitionFormat,
    setCompetitionFormat,
    courtsCount,
    setCourtsCount,
    legs,
    setLegs,
    playoffTeams,
    setPlayoffTeams,
    maxTeams,
    setMaxTeams,
    maxRosterSize,
    setMaxRosterSize,
    halfDuration,
    setHalfDuration,
    halftimeDuration,
    setHalftimeDuration,
    intervalDuration,
    setIntervalDuration,
    overtimeDuration,
    setOvertimeDuration,
    opensAt,
    setOpensAt,
    closesAt,
    setClosesAt,
    location,
    setLocation,
    startDate,
    setStartDate,
    message,
    setMessage,
    createdTournament,
    setCreatedTournament,
    loading,
    setLoading,
  }
}
