'use client'

import type { LucideIcon } from 'lucide-react'

export type Discipline = { id: string; name: string; code: string }
export type Modality = { id: string; name: string; code: string; discipline_id: string }
export type ModalityRule = {
  id: string
  modality_id: string
  players_on_field: number
  max_roster_size: number
  substitutions_allowed: number | null
  substitutions_unlimited: boolean
  half_duration_minutes: number
  halftime_duration_minutes: number
  extra_time_allowed: boolean
  extra_time_half_minutes: number | null
  draws_allowed: boolean
}
export type EventOption = { id: string; title: string; description: string; icon: LucideIcon; enabled: boolean }
