'use client'

import { Building2, CalendarDays, MapPin } from 'lucide-react';
import { TournamentSport } from './types';

export function sportOf(code?: string | null): TournamentSport {
  return code === 'futbol' ? 'futbol' : code === 'baloncesto' ? 'baloncesto' : 'rugby'
}

// Arte de líneas de cancha que se usa cuando el torneo no tiene banner.
export function defaultMeta(dates: string, location?: string | null, organizer?: string | null) {
  return [
    { icon: CalendarDays, label: dates },
    ...(location ? [{ icon: MapPin, label: location }] : []),
    ...(organizer ? [{ icon: Building2, label: `Organiza ${organizer}` }] : []),
  ]
}
