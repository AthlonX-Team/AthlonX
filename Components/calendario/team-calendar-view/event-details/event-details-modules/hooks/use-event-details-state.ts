'use client'

import { useState } from 'react'
import { CalendarEvent, EventType, EventUpdateInput } from '../../../types'
import { eventOption, toDateTimeInputValue } from '../../../utils'
import type { createEventdetailsPart1 } from '../actions/part-1'

// Estado y valores derivados de event-details.
export function useEventdetailsState({
  event,
  canManage,
  saving,
  onClose,
  onSave,
  onDelete,
}: {
  event: CalendarEvent
  canManage: boolean
  saving: boolean
  onClose: () => void
  onSave: (eventId: string, input: EventUpdateInput) => Promise<boolean>
  onDelete: (eventId: string) => Promise<boolean>
}) {
  const option = eventOption(event.event_type)
  const Icon = option.icon
  const tournamentId = event.id.startsWith('tournament:') ? event.id.slice('tournament:'.length) : null
  const [editing, setEditing] = useState(false)
  const [title, setTitle] = useState(event.title)
  const [eventType, setEventType] = useState<EventType>(event.event_type)
  const [startsAt, setStartsAt] = useState(toDateTimeInputValue(new Date(event.starts_at)))
  const [endsAt, setEndsAt] = useState(toDateTimeInputValue(new Date(event.ends_at)))
  const [location, setLocation] = useState(event.location || '')
  const [description, setDescription] = useState(event.description || '')
  const [allDay, setAllDay] = useState(event.all_day)
  return {
    event,
    canManage,
    saving,
    onClose,
    onSave,
    onDelete,
    option,
    Icon,
    tournamentId,
    editing,
    setEditing,
    title,
    setTitle,
    eventType,
    setEventType,
    startsAt,
    setStartsAt,
    endsAt,
    setEndsAt,
    location,
    setLocation,
    description,
    setDescription,
    allDay,
    setAllDay,
  }
}

export type EventdetailsVm = ReturnType<typeof useEventdetailsState> & ReturnType<typeof createEventdetailsPart1>
