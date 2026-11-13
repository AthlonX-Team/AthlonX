import { supabase } from '../../../../../../lib/supabase';
import { CalendarEvent, EventUpdateInput } from '../../../types';
import { organizationCalendarEventSelect, teamCalendarEventSelect } from '../../../utils';
import type { useLegacyteamcalendarpageState } from '../../_hooks/use-legacy-team-calendar-page-state';
import type { createLegacyteamcalendarpagePart1 } from './part-1';
import type { createLegacyteamcalendarpagePart2 } from './part-2';
import type { createLegacyteamcalendarpagePart3 } from './part-3';

export function createLegacyteamcalendarpagePart4(ctx: ReturnType<typeof useLegacyteamcalendarpageState> & ReturnType<typeof createLegacyteamcalendarpagePart1> & ReturnType<typeof createLegacyteamcalendarpagePart2> & ReturnType<typeof createLegacyteamcalendarpagePart3>) {
  const { events, setEvents, monthCursor, setSelectedEvent, setSaving, error, setError, setSuccess } = ctx

  function canManageEvent(event: CalendarEvent) {
      return event.editable
    }
  async function updateEvent(eventId: string, input: EventUpdateInput) {
      if (!supabase) return false
  
      const currentEvent = events.find((event) => event.id === eventId)
      if (!currentEvent || !canManageEvent(currentEvent)) return false
  
      setSaving(true)
      setError('')
      setSuccess('')
  
      const updatedEventResult = currentEvent.source_type === 'organization'
        ? await supabase.from('organization_calendar_events').update(input).eq('id', eventId).select(organizationCalendarEventSelect).single()
        : await supabase.from('team_calendar_events').update(input).eq('id', eventId).select(teamCalendarEventSelect).single()
      const { data: updatedEvent, error: updateError } = updatedEventResult
  
      if (updateError || !updatedEvent) {
        setError(updateError?.message || 'No se pudo actualizar la actividad.')
        setSaving(false)
        return false
      }
  
      const eventWithSource = {
        ...updatedEvent,
        source_type: currentEvent.source_type,
        source_name: currentEvent.source_name,
        source_id: currentEvent.source_id,
        discipline_id: currentEvent.discipline_id,
        discipline_name: currentEvent.discipline_name,
        editable: currentEvent.editable,
      } as CalendarEvent
      setEvents((current) => current
        .map((event) => event.id === eventId ? eventWithSource : event)
        .sort((left, right) => new Date(left.starts_at).getTime() - new Date(right.starts_at).getTime()))
      setSelectedEvent(eventWithSource)
      setSuccess('Actividad actualizada correctamente.')
      setSaving(false)
      return true
    }
  async function deleteEvent(eventId: string) {
      if (!supabase) return false
  
      const currentEvent = events.find((event) => event.id === eventId)
      if (!currentEvent || !canManageEvent(currentEvent)) return false
  
      const confirmed = window.confirm(`¿Eliminar la actividad "${currentEvent.title}"?`)
      if (!confirmed) return false
  
      setSaving(true)
      setError('')
      const tableName = currentEvent.source_type === 'organization'
        ? 'organization_calendar_events'
        : 'team_calendar_events'
      const { error: deleteError } = await supabase
        .from(tableName)
        .delete()
        .eq('id', eventId)
  
      if (deleteError) {
        setError(deleteError.message)
        setSaving(false)
        return false
      }
  
      setEvents((current) => current.filter((event) => event.id !== eventId))
      setSelectedEvent(null)
      setSuccess('Actividad eliminada correctamente.')
      setSaving(false)
      return true
    }
  const monthLabel = new Intl.DateTimeFormat('es-PA', {
      month: 'long',
      year: 'numeric',
    }).format(monthCursor)

  return {
    canManageEvent,
    updateEvent,
    deleteEvent,
    monthLabel,
  }
}
