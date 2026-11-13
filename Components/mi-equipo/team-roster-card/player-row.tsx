'use client'

import Link from 'next/link'
import { Avatar, Badge, cx } from '../ui'
import { RosterPlayer } from '../use-team-roster/types'

export function PlayerRow({ player, menu, onEditNumber }: { player: RosterPlayer; menu: React.ReactNode; onEditNumber?: () => void }) {
  const status = player.pending ? (
    <Badge tone="warning">
      <span className="md:hidden">Pendiente</span>
      <span className="hidden md:inline">Invitación pendiente</span>
    </Badge>
  ) : (
    <Badge tone="success">Activo</Badge>
  )
  const name = player.profileId ? (
    <Link href={`/perfil/${player.profileId}`} className="truncate font-semibold text-[var(--ax-text)] decoration-[var(--ax-accent-text)] underline-offset-4 hover:underline">
      {player.fullName}
    </Link>
  ) : (
    <span className="truncate font-semibold text-[var(--ax-text)]">{player.fullName}</span>
  )
  return (
    <div className={'flex min-h-[60px] items-center gap-3 rounded-[10px] py-2 transition-colors duration-150 hover:bg-[var(--ax-hover)] md:grid ' +
      'md:grid-cols-[28px_minmax(0,1fr)_140px_176px_36px] md:gap-4 md:px-4 md:py-0'}>
      {onEditNumber ? (
        <button
          type="button"
          onClick={onEditNumber}
          aria-label={player.shirtNumber === null ? `Asignar dorsal a ${player.fullName}` : `Cambiar dorsal ${player.shirtNumber} de ${player.fullName}`}
          title={player.shirtNumber === null ? 'Asignar dorsal' : 'Cambiar dorsal'}
          className={'-ml-1.5 flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-sm font-semibold tabular-nums ' +
            'text-[var(--ax-muted)] transition-colors duration-150 hover:bg-[var(--ax-surface-raised)] hover:text-[var(--ax-text)] md:ml-[-6px]'}
        >
          {player.shirtNumber ?? '—'}
        </button>
      ) : (
        <span className="w-[22px] shrink-0 text-sm font-semibold tabular-nums text-[var(--ax-muted)] md:w-auto">{player.shirtNumber ?? '—'}</span>
      )}
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <Avatar name={player.fullName} src={player.avatarUrl} />
        <div className="min-w-0 flex-1">
          <p className="flex text-[15px] md:text-sm">{name}</p>
          <p className="hidden truncate text-xs text-[var(--ax-muted)] md:block">{player.username ? `@${player.username}` : 'Perfil registrado'}</p>
          <div className="mt-1 flex items-center gap-2 md:hidden">
            <span className="truncate text-[13px] text-[var(--ax-text-secondary)]">{player.position || 'Sin posición'}</span>
            {status}
          </div>
        </div>
      </div>
      <span className={cx('hidden truncate text-sm md:block', player.position ? 'text-[var(--ax-text-secondary)]' : 'text-[var(--ax-muted)]')}>{player.position || 'Sin asignar'}</span>
      <span className="hidden md:block">{status}</span>
      {menu}
    </div>
  )
}

// Dorsal y posición del jugador (panel inline, mismo lenguaje que el editor de rol).
