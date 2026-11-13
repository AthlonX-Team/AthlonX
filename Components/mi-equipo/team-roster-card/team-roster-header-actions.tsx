'use client'

import { Settings2, UserPlus } from 'lucide-react'
import { Button, IconButton } from '../ui'
import { TeamDivision } from '../use-team-roster/types'

// Botones del encabezado de la plantilla: añadir jugador y gestionar divisiones (en móvil, solo iconos).
export function TeamRosterHeaderActions({
  canManage,
  panel,
  setPanel,
  divisions,
}: {
  canManage: boolean
  panel: 'invite' | 'divisions' | null
  setPanel: (panel: 'invite' | 'divisions' | null) => void
  divisions: TeamDivision[]
}) {
  if (!canManage) return null
  const togglePanel = (next: 'invite' | 'divisions') => setPanel(panel === next ? null : next)
  return (
    <>
      <span className="hidden sm:contents">
        <Button variant="ghost" size="sm" icon={Settings2} onClick={() => togglePanel('divisions')} aria-expanded={panel === 'divisions'}>
          Divisiones
        </Button>
        <Button variant="secondary" size="sm" icon={UserPlus} onClick={() => togglePanel('invite')} disabled={!divisions.length} aria-expanded={panel === 'invite'}>
          Añadir jugador
        </Button>
      </span>
      <span className="contents sm:hidden">
        <IconButton icon={UserPlus} label="Añadir jugador" onClick={() => togglePanel('invite')} disabled={!divisions.length} />
        <IconButton icon={Settings2} label="Gestionar divisiones" onClick={() => togglePanel('divisions')} />
      </span>
    </>
  )
}
