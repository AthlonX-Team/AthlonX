'use client'

import { Bell, Hash, Trophy, UserPlus } from 'lucide-react'

export type Notification = {
  id: string
  title: string
  body: string
  link: string | null
  affiliation_request_id: string | null
  player_number_change_request_id: string | null
  tournament_team_invitation_id: string | null
  read_at: string | null
  created_at: string
}

export function notificationIcon(notification: Notification) {
  if (notification.tournament_team_invitation_id) return Trophy
  if (notification.player_number_change_request_id) return Hash
  if (notification.affiliation_request_id) return UserPlus
  return Bell
}

export function formatRelative(value: string) {
  const minutes = Math.max(1, Math.round((Date.now() - new Date(value).getTime()) / 60000))
  if (minutes < 60) return `hace ${minutes} min`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `hace ${hours} h`
  const days = Math.round(hours / 24)
  return days === 1 ? 'ayer' : `hace ${days} días`
}
