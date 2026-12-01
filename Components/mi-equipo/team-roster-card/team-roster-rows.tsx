'use client'

import { ChevronDown } from 'lucide-react'
import { cx, MenuItem, RowMenu } from '../ui'
import { MemberRoleEditor, RemoveConfirm } from '../member-role-editor'
import { RosterPlayer, TeamDivision, TeamMember } from '../use-team-roster/types'
import { MovePanel } from './move-panel'
import { PlayerDetailsEditor } from './player-details-editor'
import { PlayerRow } from './player-row'
import type { RowPanel } from './team-roster-card'

// Lista de jugadores de la división activa: fila por jugador, paneles de acción y paginación.
export function TeamRosterRows({
  teamId,
  rows,
  visible,
  normalized,
  expanded,
  setExpanded,
  activeTabName,
  rowPanel,
  setRowPanel,
  busyKey,
  canEditDetails,
  menuFor,
  positions,
  divisions,
  members,
  onMove,
  onRemove,
  onDetailsSaved,
  visibleRows,
}: {
  teamId: string
  rows: RosterPlayer[]
  visible: RosterPlayer[]
  normalized: string
  expanded: boolean
  setExpanded: (update: (current: boolean) => boolean) => void
  activeTabName?: string
  rowPanel: RowPanel
  setRowPanel: (panel: RowPanel) => void
  busyKey: string
  canEditDetails: (player: RosterPlayer) => boolean
  menuFor: (player: RosterPlayer) => MenuItem[]
  positions: string[]
  divisions: TeamDivision[]
  members: TeamMember[]
  onMove: (player: RosterPlayer, divisionId: string) => void
  onRemove: (player: RosterPlayer) => void
  onDetailsSaved: (text: string) => Promise<void>
  visibleRows: number
}) {
  return (
    <div>
      <div
        aria-hidden="true"
        className={cx(
          'hidden h-9 grid-cols-[28px_minmax(0,1fr)_140px_176px_36px] items-center gap-4 rounded-lg bg-[var(--ax-surface-raised)] px-4',
          'text-[11px] font-semibold uppercase tracking-[.08em] text-[var(--ax-muted)] md:grid'
        )}
      >
        <span>#</span>
        <span>Jugador</span>
        <span>Posición</span>
        <span>Estado</span>
        <span />
      </div>
      <ul aria-label={`Jugadores de ${activeTabName}`}>
        {visible.map((player) => {
          const open = rowPanel?.key === player.key ? rowPanel.kind : null
          return (
            <li key={player.key} className="border-b border-[var(--ax-line)] py-1 md:py-0">
              <PlayerRow
                player={player}
                onEditNumber={canEditDetails(player) ? () => setRowPanel({ key: player.key, kind: 'details' }) : undefined}
                menu={<RowMenu label={`Acciones para ${player.fullName}`} items={menuFor(player)} />}
              />
              {open === 'details' && (
                <PlayerDetailsEditor teamId={teamId} player={player} positions={positions} onClose={() => setRowPanel(null)} onSaved={onDetailsSaved} />
              )}
              {open === 'edit' && player.member && (
                <MemberRoleEditor teamId={teamId} roles={members.filter((member) => member.user_id === player.userId)} onClose={() => setRowPanel(null)} />
              )}
              {open === 'move' && (
                <MovePanel
                  player={player}
                  divisions={divisions}
                  busy={busyKey === player.key}
                  onCancel={() => setRowPanel(null)}
                  onMove={(divisionId) => onMove(player, divisionId)}
                />
              )}
              {open === 'remove' && (
                <RemoveConfirm
                  name={player.fullName}
                  title={`¿Seguro que quieres eliminar a ${player.fullName} del equipo?`}
                  confirmLabel="Sí, eliminar"
                  detail="Sale de la plantilla y de las próximas convocatorias, y pierde su rol de jugador. Se borran su dorsal y posición si no está en otro equipo. No se puede deshacer."
                  busy={busyKey === player.key}
                  onCancel={() => setRowPanel(null)}
                  onConfirm={() => onRemove(player)}
                />
              )}
              {open && <div className="h-2" />}
            </li>
          )
        })}
      </ul>
      <div className="flex items-center justify-between gap-3 pt-4">
        <p className="text-[13px] text-[var(--ax-muted)]">
          {normalized ? (
            `${rows.length} ${rows.length === 1 ? 'resultado' : 'resultados'}`
          ) : (
            <>
              Mostrando {visible.length} de {rows.length}
              <span className="hidden sm:inline"> en {activeTabName}</span>
            </>
          )}
        </p>
        {!normalized && rows.length > visibleRows && (
          <button
            type="button"
            onClick={() => setExpanded((current) => !current)}
            className="inline-flex cursor-pointer items-center gap-1 text-[13px] font-semibold text-[var(--ax-accent-text)] hover:underline"
          >
            {expanded ? 'Ver menos' : 'Ver todos'}
            <ChevronDown size={16} aria-hidden="true" className={cx('transition-transform duration-150', expanded ? 'rotate-180' : '-rotate-90')} />
          </button>
        )}
      </div>
    </div>
  )
}
