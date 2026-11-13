import { ArrowRightLeft, Hash, Pencil, Trash2, User } from 'lucide-react'
import type { MenuItem } from '../ui'
import { RosterPlayer, TeamDivision } from '../use-team-roster/types'
import type { RowPanel } from './team-roster-card'

// Menú de acciones de cada fila: perfil, dorsal, rol, división y baja, según lo que pueda hacer quien mira.
export function buildRosterMenu(
  player: RosterPlayer,
  {
    canManage,
    canEditDetails,
    divisions,
    setRowPanel,
  }: {
    canManage: boolean
    canEditDetails: (player: RosterPlayer) => boolean
    divisions: TeamDivision[]
    setRowPanel: (panel: RowPanel) => void
  }
): MenuItem[] {
  const items: MenuItem[] = []
  if (player.profileId) items.push({ label: 'Ver perfil', icon: User, href: `/perfil/${player.profileId}` })
  if (!canManage || player.pending) return items
  if (canEditDetails(player))
    items.push({ label: 'Editar dorsal y posición', icon: Hash, onSelect: () => setRowPanel({ key: player.key, kind: 'details' }) })
  if (player.member) items.push({ label: 'Editar rol y cargo', icon: Pencil, onSelect: () => setRowPanel({ key: player.key, kind: 'edit' }) })
  if (player.source === 'roster' && divisions.length > 1)
    items.push({ label: 'Mover a otra división', icon: ArrowRightLeft, onSelect: () => setRowPanel({ key: player.key, kind: 'move' }) })
  items.push({ label: 'Quitar del equipo', icon: Trash2, tone: 'danger', separated: true, onSelect: () => setRowPanel({ key: player.key, kind: 'remove' }) })
  return items
}
