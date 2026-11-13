'use client'

import { useMemo, useState } from 'react'
import { ManagedTeam } from '../../../../../lib/team-access'
import { CalendarEvent, CalendarScope, Discipline, EventType, OrganizationSource } from '../../types'
import { startOfDay } from '../../utils'

// Estado y valores derivados de legacy-team-calendar-page.
export function useLegacyteamcalendarpageState() {
  const [teams, setTeams] = useState<ManagedTeam[]>([])
  const [organizations, setOrganizations] = useState<OrganizationSource[]>([])
  const [disciplines, setDisciplines] = useState<Discipline[]>([])
  const [teamDivisions, setTeamDivisions] = useState<Array<{ id: string; team_id: string; name: string; athlonx_code: string | null }>>([])
  const [events, setEvents] = useState<CalendarEvent[]>([])
  const [selectedTeamId, setSelectedTeamId] = useState('all')
  const [selectedOrganizationId, setSelectedOrganizationId] = useState('')
  const [sourceFilter, setSourceFilter] = useState('all')
  const [disciplineFilter, setDisciplineFilter] = useState('all')
  const [eventTypeFilter, setEventTypeFilter] = useState<EventType | 'all'>('all')
  const [calendarScope, setCalendarScope] = useState<CalendarScope>({ type: 'global', id: null, name: 'Todas mis entidades' })
  const [monthCursor, setMonthCursor] = useState(() => startOfDay(new Date()))
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null)
  const [showComposer, setShowComposer] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const visibleEvents = useMemo(() => {
    return events.filter((event) => {
      const matchesSource = sourceFilter === 'all' || `${event.source_type}:${event.source_id}` === sourceFilter
      const matchesDiscipline = disciplineFilter === 'all' || event.discipline_id === disciplineFilter
      const matchesType = eventTypeFilter === 'all' || event.event_type === eventTypeFilter
      return matchesSource && matchesDiscipline && matchesType
    })
  }, [disciplineFilter, eventTypeFilter, events, sourceFilter])
  const upcomingEvents = useMemo(() => {
    const now = new Date()
    return visibleEvents
      .filter((event) => new Date(event.ends_at) >= now)
      .sort((left, right) => new Date(left.starts_at).getTime() - new Date(right.starts_at).getTime())
      .slice(0, 8)
  }, [visibleEvents])
  const calendarDays = useMemo(() => {
    const firstDay = new Date(monthCursor.getFullYear(), monthCursor.getMonth(), 1)
    const mondayOffset = (firstDay.getDay() + 6) % 7
    return Array.from({ length: 42 }, (_, index) => {
      return new Date(monthCursor.getFullYear(), monthCursor.getMonth(), index - mondayOffset + 1)
    })
  }, [monthCursor])
  return {
    teams,
    setTeams,
    organizations,
    setOrganizations,
    disciplines,
    setDisciplines,
    teamDivisions,
    setTeamDivisions,
    events,
    setEvents,
    selectedTeamId,
    setSelectedTeamId,
    selectedOrganizationId,
    setSelectedOrganizationId,
    sourceFilter,
    setSourceFilter,
    disciplineFilter,
    setDisciplineFilter,
    eventTypeFilter,
    setEventTypeFilter,
    calendarScope,
    setCalendarScope,
    monthCursor,
    setMonthCursor,
    selectedEvent,
    setSelectedEvent,
    showComposer,
    setShowComposer,
    loading,
    setLoading,
    saving,
    setSaving,
    error,
    setError,
    success,
    setSuccess,
    visibleEvents,
    upcomingEvents,
    calendarDays,
  }
}
