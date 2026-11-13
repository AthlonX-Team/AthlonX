'use client'

import { useEffect } from 'react';
import { toDateTimeInputValue } from '../../utils';
import type { EventdetailsVm } from './event-details-vm';

// Efectos de event-details: sincronizan con el estado y con los datos.
export function useEventdetailsSync(vm: EventdetailsVm) {
  const { event, setEditing, setTitle, setEventType, setStartsAt, setEndsAt, setLocation, setDescription, setAllDay } = vm
  useEffect(() => {
      setEditing(false)
      setTitle(event.title)
      setEventType(event.event_type)
      setStartsAt(toDateTimeInputValue(new Date(event.starts_at)))
      setEndsAt(toDateTimeInputValue(new Date(event.ends_at)))
      setLocation(event.location || '')
      setDescription(event.description || '')
      setAllDay(event.all_day)
    }, [event])
}
