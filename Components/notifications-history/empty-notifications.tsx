'use client'

import { Bell, CheckCircle2, MailOpen } from 'lucide-react';
import { EmptyState } from '../mi-equipo/ui';

export function EmptyNotifications({ filter }: { filter: Filter }) {
  if (filter === 'pending') return <EmptyState icon={CheckCircle2} title="No tienes nada pendiente" description="Las invitaciones y solicitudes nuevas aparecerán aquí." />
  if (filter === 'unread') return <EmptyState icon={MailOpen} title="Estás al día" description="Ya leíste todas tus notificaciones." />
  return <EmptyState icon={Bell} title="Todavía no tienes notificaciones" description="Aquí verás las invitaciones a equipos y torneos, y los avisos de tu cuenta." />
}

export type RequestState = { id: string; status: 'pending' | 'accepted' | 'rejected'; responded_at: string | null }
export type TournamentInvitationState = { id: string; tournament_id: string; status: 'pending' | 'accepted' | 'declined' | 'cancelled'; responded_at: string | null }
export type Filter = 'all' | 'pending' | 'unread'
