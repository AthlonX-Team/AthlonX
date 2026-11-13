'use client'

import { Card } from '../../mi-perfil/ui'
import { LockedFeature } from '../../organizacion/plan-ui/locked-feature'
import { teamFlag, useTeamUsage } from './utils'

export function TeamEventPermissionsCard({ teamId }: { teamId: string }) {
  const { usage } = useTeamUsage(teamId)
  return (
    <Card title="Permisos de edición por evento">
      {!usage ? null : teamFlag(usage, 'permisos_evento') ? (
        <p className="text-sm text-[var(--ax-text-secondary)]">
          Da permiso para editar un evento a cualquier persona con permiso de staff del equipo. Se asigna desde el detalle del evento en Calendario.
        </p>
      ) : (
        <LockedFeature label="Permiso para editar eventos a personas con permiso de staff" />
      )}
    </Card>
  )
}

// Mi perfil · Configuración: temporada del equipo (se usa en Estadísticas y Finanzas).
