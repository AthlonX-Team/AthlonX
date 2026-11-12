'use client'

import { Bell, CheckCircle2, MailOpen } from 'lucide-react';
import { EmptyState } from '../mi-equipo/ui';
import { Filter } from './types';

export function EmptyNotifications({ filter }: { filter: Filter }) {
  if (filter === 'pending') return <EmptyState icon={CheckCircle2} title="No tienes nada pendiente" description="Las invitaciones y solicitudes nuevas aparecerán aquí." />
  if (filter === 'unread') return <EmptyState icon={MailOpen} title="Estás al día" description="Ya leíste todas tus notificaciones." />
  return <EmptyState icon={Bell} title="Todavía no tienes notificaciones" description="Aquí verás las invitaciones a equipos y torneos, y los avisos de tu cuenta." />
}
