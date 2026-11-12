'use client'

import { Badge } from '../../mi-equipo/ui';

export function StatusBadge({ status }: { status: string }) {
  const labels: Record<string, string> = { draft: 'Borrador', published: 'Publicado', in_progress: 'En curso', finished: 'Finalizado' }
  return <Badge tone={status === 'in_progress' || status === 'published' ? 'success' : status === 'draft' ? 'warning' : 'neutral'}>{labels[status] || status}</Badge>
}
