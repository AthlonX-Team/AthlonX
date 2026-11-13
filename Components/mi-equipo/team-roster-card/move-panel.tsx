'use client'

import { X } from 'lucide-react'
import { Segment } from '../ui'
import { RosterPlayer, TeamDivision } from '../use-team-roster/types'

export function MovePanel({
  player,
  divisions,
  busy,
  onCancel,
  onMove,
}: {
  player: RosterPlayer
  divisions: TeamDivision[]
  busy: boolean
  onCancel: () => void
  onMove: (divisionId: string) => void
}) {
  const others = divisions.filter((division) => division.id !== player.divisionId)
  return (
    <div className="ax-drop-in mt-2 rounded-[14px] border border-[var(--ax-line-strong)] bg-[var(--ax-surface-sunken)] p-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-semibold text-[var(--ax-text)]">Mover a {player.fullName} a…</p>
        <button
          type="button"
          onClick={onCancel}
          aria-label="Cancelar"
          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[var(--ax-muted)] hover:bg-[var(--ax-hover)] hover:text-[var(--ax-text)]"
        >
          <X size={16} />
        </button>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {others.map((division) => (
          <Segment key={division.id} active={false} label={division.name} disabled={busy} onClick={() => onMove(division.id)} />
        ))}
      </div>
    </div>
  )
}

// Gestión de divisiones (no tenía diseño en Figma: sigue el mismo estilo de los paneles inline).
