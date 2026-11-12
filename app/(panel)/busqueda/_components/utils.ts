'use client'

import { PANAMA_CITIES } from '../../../../lib/location-options'
import { Filters, Officiality, TypeFilter } from './types';

export const PAGE_SIZE = 10
export const defaultFilters: Filters = { discipline: 'all', location: '', officiality: 'todos' }
export const disciplines = [
  { value: 'all', label: 'Todas las disciplinas' },
  { value: 'baloncesto', label: 'Basketball' },
  { value: 'futbol', label: 'Fútbol' },
  { value: 'rugby', label: 'Rugby' },
]
export const cities = [{ value: '', label: 'Todas las ciudades' }, ...PANAMA_CITIES.map((city) => ({ value: city, label: city }))]
export const officialityOptions: { value: Officiality; label: string }[] = [
  { value: 'todos', label: 'Oficiales y no oficiales' },
  { value: 'oficiales', label: 'Solo oficiales' },
  { value: 'no_oficiales', label: 'Solo no oficiales' },
]
export const typeSegments: { value: TypeFilter; label: string }[] = [
  { value: 'todos', label: 'Todos' },
  { value: 'persona', label: 'Personas' },
  { value: 'equipo', label: 'Equipos' },
  { value: 'organizacion', label: 'Organizaciones' },
  { value: 'torneo', label: 'Torneos' },
]
