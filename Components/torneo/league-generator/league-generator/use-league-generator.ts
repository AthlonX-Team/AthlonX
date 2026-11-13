'use client'

import { useMemo, useState } from 'react'
import { leaguePool, leagueStandings, orderDate, pairKey, scheduleBlocks, splitIntoDates, LeaguePairing } from '../../../../lib/league'
import type { Division, LeagueMatch, LeagueSettings, Mode, ScheduleDate, Team } from '../types'
import { addDays } from '../utils'
import { finalPairingsOf, quarterPairingsOf, semiPairingsOf } from './league-playoffs'

export type LeagueGeneratorProps = {
  mode: Mode
  modePicker: React.ReactNode
  divisions: Division[]
  teams: Team[]
  matches: LeagueMatch[]
  stageByFixture: Record<string, string>
  settings: LeagueSettings
  adjustments: Record<string, number>
  startDate: string | null
  canManage: boolean
  onQueue: (dates: ScheduleDate[], settings: LeagueSettings, summary: string) => void
  onOpenCalendar?: () => void
}

// Estado, vista previa y fases finales del generador de liga. Las tarjetas leen este objeto.
export function useLeagueGenerator({ mode, divisions, teams, matches, stageByFixture, settings: initialSettings, adjustments, startDate, canManage, onQueue }: LeagueGeneratorProps) {
  const [settings, setSettings] = useState<LeagueSettings>(initialSettings)
  const [matchesPerDate, setMatchesPerDate] = useState('')
  const [maxPerTeam, setMaxPerTeam] = useState('2')
  const [allowBackToBack, setAllowBackToBack] = useState(false)
  const [firstDate, setFirstDate] = useState(startDate || '')
  const [daysBetween, setDaysBetween] = useState('7')
  // Con "Personalizado" cada fecha tiene su propio día (por defecto, una por semana).
  const [customDates, setCustomDates] = useState<Record<number, string>>({})
  const custom = daysBetween === 'custom'
  const thisYear = new Date().getFullYear()
  const dateLimits = { min: `${thisYear - 1}-01-01`, max: `${thisYear + 3}-12-31` }
  const [firstTime, setFirstTime] = useState('08:00')
  const [recesses, setRecesses] = useState<{ id: number; afterBlock: string; minutes: string }[]>([])
  const [manualDivisionId, setManualDivisionId] = useState(divisions[0]?.id || '')
  const [localTeamId, setLocalTeamId] = useState('')
  const [visitorTeamId, setVisitorTeamId] = useState('')
  const [manualPairings, setManualPairings] = useState<LeaguePairing[]>([])
  const [finalWinners, setFinalWinners] = useState<Record<string, string>>({})
  const [error, setError] = useState('')
  const [queued, setQueued] = useState('')

  const update = (patch: Partial<LeagueSettings>) => { setSettings((current) => ({ ...current, ...patch })); setQueued('') }
  const teamName = (id: string) => teams.find((team) => team.id === id)?.name || 'Equipo'
  const divisionName = (id: string) => divisions.find((division) => division.id === id)?.name || 'División'
  const leagueMatches = matches.filter((match) => (stageByFixture[match.fixture_id] || 'league') === 'league')
  const divisionTeams = divisions.map((division) => ({ id: division.id, name: division.name, teamIds: teams.filter((team) => team.division_id === division.id).map((team) => team.id) })).filter((division) => division.teamIds.length > 1)
  const existingPairings = leagueMatches.map((match) => ({ divisionId: match.division_id || '', localTeamId: match.local_team_id, visitorTeamId: match.visitor_team_id }))
  const pool = useMemo(() => leaguePool(divisionTeams, settings.legs, existingPairings), [JSON.stringify(divisionTeams), settings.legs, existingPairings.length])
  const totalLeague = divisionTeams.reduce((total, division) => total + division.teamIds.length * (division.teamIds.length - 1) / 2 * settings.legs, 0)
  const perTeam = divisionTeams.length ? (Math.max(...divisionTeams.map((division) => division.teamIds.length)) - 1) * settings.legs : 0
  const teamCount = divisionTeams.reduce((total, division) => total + division.teamIds.length, 0)
  const cap = Math.max(1, Number(maxPerTeam) || 1)
  const suggested = Math.max(1, Math.min(pool.length || 1, Math.floor(teamCount * cap / 2)))
  const perDate = Number(matchesPerDate) || suggested
  const timing = {
    firstTime,
    halfMinutes: settings.halfMinutes,
    halftimeMinutes: settings.halftimeMinutes,
    intervalMinutes: settings.intervalMinutes,
    courts: settings.courts,
    recesses: recesses.filter((recess) => Number(recess.afterBlock) > 0 && Number(recess.minutes) > 0).map((recess) => ({ afterBlock: Number(recess.afterBlock), minutes: Number(recess.minutes) })),
  }

  // Vista previa: fechas parejas, orden por tandas y horarios.
  const preview = useMemo(() => {
    const groups: LeaguePairing[][] | null = mode === 'automatic' ? splitIntoDates(pool, perDate, cap) : manualPairings.length ? [manualPairings] : []
    if (!groups) return { dates: [] as ScheduleDate[], issue: 'Con ese máximo por equipo no se pueden armar las fechas. Sube el máximo de partidos por equipo.' }
    const dates: ScheduleDate[] = []
    for (const [index, group] of groups.entries()) {
      const blocks = orderDate(group, settings.courts, allowBackToBack)
      const ordered = blocks.flat()
      const times = scheduleBlocks(blocks.map((block) => block.length), timing)
      dates.push({ calendarDate: mode === 'automatic' ? (custom && index > 0 ? customDates[index] || addDays(firstDate, index * 7) : addDays(firstDate, index * (Number(daysBetween) || 7))) : firstDate || null, stage: 'league', recesses: times.recesses, matches: ordered.map((pairing, position) => ({ ...pairing, ...times.slots[position] })) })
    }
    return { dates, issue: '' }
  }, [mode, pool, perDate, cap, manualPairings, settings.courts, allowBackToBack, JSON.stringify(timing), firstDate, daysBetween, custom, JSON.stringify(customDates)])

  function addManual() {
    if (!manualDivisionId || !localTeamId || !visitorTeamId || localTeamId === visitorTeamId) return
    const key = pairKey(localTeamId, visitorTeamId)
    const played = existingPairings.filter((pairing) => pairKey(pairing.localTeamId, pairing.visitorTeamId) === key).length
    const pending = manualPairings.filter((pairing) => pairKey(pairing.localTeamId, pairing.visitorTeamId) === key).length
    if (played + pending >= settings.legs) return setError(`${teamName(localTeamId)} y ${teamName(visitorTeamId)} ya tienen ${settings.legs === 1 ? 'su partido' : `sus ${settings.legs} partidos`} de la liga.`)
    setManualPairings((current) => [...current, { divisionId: manualDivisionId, localTeamId, visitorTeamId }])
    setLocalTeamId('')
    setVisitorTeamId('')
    setError('')
  }

  function queue(dates: ScheduleDate[], summary: string) {
    setError('')
    if (!canManage || !dates.length) return
    if (dates.some((date) => !date.calendarDate)) return setError('Elige el día de la fecha.')
    onQueue(dates, settings, summary)
    setQueued(summary)
    setManualPairings([])
  }

  // Fase final: cuartos (8), semifinales (4 o 2), o final directa (2).
  const playoffDates = matches.filter((match) => ['quarterfinal', 'semifinal', 'final'].includes(stageByFixture[match.fixture_id] || ''))
  const quarters = playoffDates.filter((match) => stageByFixture[match.fixture_id] === 'quarterfinal')
  const semis = playoffDates.filter((match) => stageByFixture[match.fixture_id] === 'semifinal')
  const finals = playoffDates.filter((match) => stageByFixture[match.fixture_id] === 'final')
  const pendingLeague = leagueMatches.filter((match) => match.status !== 'finished').length + pool.length
  const standingsByDivision = divisionTeams.map((division) => ({ ...division, rows: leagueStandings(division.teamIds, leagueMatches.filter((match) => match.division_id === division.id), adjustments) }))
  const winnerOf = (match: LeagueMatch) => match.status !== 'finished' ? '' : match.local_score > match.visitor_score ? match.local_team_id : match.visitor_score > match.local_score ? match.visitor_team_id : finalWinners[match.id] || ''
  const quarterPairings = quarterPairingsOf(standingsByDivision, settings.playoffTeams)
  const semiPairings = semiPairingsOf(standingsByDivision, settings.playoffTeams, quarters, winnerOf)
  const finalPairings = finalPairingsOf(standingsByDivision, settings.playoffTeams, semis, winnerOf)
  const tiedSemis = semis.filter((match) => match.status === 'finished' && match.local_score === match.visitor_score)

  function playoffSchedule(stage: 'quarterfinal' | 'semifinal' | 'final', pairings: LeaguePairing[]): ScheduleDate[] {
    const blocks = orderDate(pairings, settings.courts, false)
    const ordered = blocks.flat()
    const times = scheduleBlocks(blocks.map((block) => block.length), { ...timing, recesses: [] })
    return [{ calendarDate: firstDate || null, stage, recesses: [], matches: ordered.map((pairing, position) => ({ ...pairing, ...times.slots[position] })) }]
  }

  const totalPreviewMatches = preview.dates.reduce((total, date) => total + date.matches.length, 0)

  return {
    mode, settings, update, teams, divisions, matches, teamCount, perTeam, totalLeague, pool, pendingLeague,
    matchesPerDate, setMatchesPerDate, suggested, maxPerTeam, setMaxPerTeam, allowBackToBack, setAllowBackToBack,
    manualDivisionId, setManualDivisionId, localTeamId, setLocalTeamId, visitorTeamId, setVisitorTeamId,
    manualPairings, setManualPairings, addManual, firstDate, setFirstDate, dateLimits, daysBetween, setDaysBetween,
    custom, customDates, setCustomDates, firstTime, setFirstTime, recesses, setRecesses,
    teamName, divisionName, preview, totalPreviewMatches, error, queued, queue,
    quarters, semis, finals, standingsByDivision, tiedSemis, playoffSchedule, quarterPairings, semiPairings, finalPairings,
  }
}

export type LeagueVm = ReturnType<typeof useLeagueGenerator>
