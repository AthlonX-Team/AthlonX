'use client'

import type { LucideIcon } from 'lucide-react'

export type EventType = 'training' | 'match' | 'game' | 'meeting' | 'other'
export type EventSourceType = 'team' | 'organization'
export type CalendarEvent = {
  id: string
  team_id: string | null
  organization_id: string | null
  created_by: string
  event_type: EventType
  title: string
  description: string | null
  location: string | null
  starts_at: string
  ends_at: string
  all_day: boolean
  created_at: string
  updated_at: string
  source_type: EventSourceType
  source_name: string
  source_id: string
  division_id: string | null
  division_name: string | null
  discipline_id: string | null
  discipline_name: string | null
  editable: boolean
}
export type EventUpdateInput = {
  event_type: EventType
  title: string
  description: string | null
  location: string | null
  starts_at: string
  ends_at: string
  all_day: boolean
}
export type EventOption = {
  value: EventType
  label: string
  icon: LucideIcon
  color: string
}
export type Discipline = {
  id: string
  name: string
  code: string
}
export type OrganizationSource = {
  id: string
  name: string
  canManage: boolean
}
export type CalendarScope = {
  type: 'global' | 'team' | 'organization'
  id: string | null
  name: string
}
