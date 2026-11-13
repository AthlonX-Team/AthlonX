import { FormEvent } from 'react';
import { supabase } from '../../../../../../lib/supabase';
import { CalendarEvent, EventType } from '../../../types';
import { organizationCalendarEventSelect, teamCalendarEventSelect } from '../../../utils';
import type { useLegacyteamcalendarpageState } from '../../_hooks/use-legacy-team-calendar-page-state';
import type { createLegacyteamcalendarpagePart1 } from './part-1';
import type { createLegacyteamcalendarpagePart2 } from './part-2';

export function createLegacyteamcalendarpagePart3(ctx: ReturnType<typeof useLegacyteamcalendarpageState> & ReturnType<typeof createLegacyteamcalendarpagePart1> & ReturnType<typeof createLegacyteamcalendarpagePart2>) {
  const { disciplines, teamDivisions, setEvents, calendarScope, setSelectedEvent, setShowComposer, setSaving, error, setError, setSuccess, activeSourceTeam, activeSourceOrganization, canManageSelectedSource } = ctx

  async function createEvent(formEvent: FormEvent<HTMLFormElement>) {
      formEvent.preventDefault()
      if (!supabase || !canManageSelectedSource) return
  
      const form = formEvent.currentTarget
      const formData = new FormData(form)
      const title = String(formData.get('title') || '').trim()
      const eventType = String(formData.get('event_type') || 'other') as EventType
      const disciplineId = String(formData.get('discipline_id') || '')
      const startsAt = String(formData.get('starts_at') || '')
      const endsAt = String(formData.get('ends_at') || '')
      const description = String(formData.get('description') || '').trim()
      const location = String(formData.get('location') || '').trim()
      const divisionId = String(formData.get('division_id') || '')
      const allDay = formData.get('all_day') === 'on'
  
      if (!title || !startsAt || !endsAt) {
        setError('Completa el título, la fecha inicial y la fecha final.')
        return
      }
      if (new Date(endsAt) <= new Date(startsAt)) {
        setError('La fecha final debe ser posterior a la fecha inicial.')
        return
      }
  
      const { data: userData } = await supabase.auth.getUser()
      if (!userData.user) {
        setError('Debes iniciar sesión para crear una actividad.')
        return
      }
  
      setSaving(true)
      setError('')
      setSuccess('')
  
      const isOrganizationEvent = calendarScope.type === 'organization'
      const source = isOrganizationEvent ? activeSourceOrganization : activeSourceTeam
      if (!source) {
        setSaving(false)
        setError('Selecciona un equipo u organización administrable para crear la actividad.')
        return
      }
      const sourceName = isOrganizationEvent ? activeSourceOrganization?.name : activeSourceTeam?.name
      const sourceDisciplineId = activeSourceTeam?.disciplineId || null
      const sourceDisciplineName = activeSourceTeam?.discipline || null
      const selectedDiscipline = disciplines.find((discipline) => discipline.id === disciplineId)
  
      const insertPayload = isOrganizationEvent
        ? {
            organization_id: source.id,
            created_by: userData.user.id,
            discipline_id: disciplineId || null,
            event_type: eventType,
            title,
            description: description || null,
            location: location || null,
            starts_at: new Date(startsAt).toISOString(),
            ends_at: new Date(endsAt).toISOString(),
            all_day: allDay,
          }
        : {
            team_id: source.id,
             division_id: divisionId || null,
            created_by: userData.user.id,
            event_type: eventType,
            title,
            description: description || null,
            location: location || null,
            starts_at: new Date(startsAt).toISOString(),
            ends_at: new Date(endsAt).toISOString(),
            all_day: allDay,
          }
      const createdEventResult = isOrganizationEvent
        ? await supabase.from('organization_calendar_events').insert(insertPayload as never).select(organizationCalendarEventSelect).single()
        : await supabase.from('team_calendar_events').insert(insertPayload as never).select(teamCalendarEventSelect).single()
      const { data: createdEvent, error: createError } = createdEventResult
  
      if (createError || !createdEvent) {
        setSaving(false)
        setError(createError?.message || 'No se pudo crear la actividad.')
        return
      }
  
      const eventWithSource = {
        ...createdEvent,
        source_type: isOrganizationEvent ? 'organization' as const : 'team' as const,
        source_name: sourceName || 'Entidad',
        source_id: source.id,
        division_id: isOrganizationEvent ? null : divisionId || null,
        division_name: isOrganizationEvent ? null : teamDivisions.find((division) => division.id === divisionId)?.name || null,
        discipline_id: isOrganizationEvent ? disciplineId || null : sourceDisciplineId,
        discipline_name: isOrganizationEvent ? selectedDiscipline?.name || null : sourceDisciplineName,
        editable: true,
      } as CalendarEvent
      setEvents((current) => [...current, eventWithSource].sort((left, right) => new Date(left.starts_at).getTime() - new Date(right.starts_at).getTime()))
      setSelectedEvent(eventWithSource)
      setShowComposer(false)
      setSuccess(`Actividad guardada. Los miembros activos de ${source.name} recibirán una notificación.`)
      setSaving(false)
      form.reset()
    }

  return {
    createEvent,
  }
}
