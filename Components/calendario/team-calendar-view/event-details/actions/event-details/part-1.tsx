'use client'

import { FormEvent } from 'react';
import type { useEventdetailsState } from '../../_hooks/use-event-details-state';

export function createEventdetailsPart1(ctx: ReturnType<typeof useEventdetailsState>) {
  const { event, onSave, setEditing, title, eventType, startsAt, endsAt, location, description, allDay } = ctx

  async function submitUpdate(formEvent: FormEvent<HTMLFormElement>) {
      formEvent.preventDefault()
      if (!title.trim() || !startsAt || !endsAt) return
      if (new Date(endsAt) <= new Date(startsAt)) return
  
      const saved = await onSave(event.id, {
        event_type: eventType,
        title: title.trim(),
        description: description.trim() || null,
        location: location.trim() || null,
        starts_at: new Date(startsAt).toISOString(),
        ends_at: new Date(endsAt).toISOString(),
        all_day: allDay,
      })
  
      if (saved) setEditing(false)
    }

  return {
    submitUpdate,
  }
}
