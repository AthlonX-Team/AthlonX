'use client'

import { PlayerCard } from './player-card'
import { DivisionMember, TeamPlayer } from './types'

export function DivisionPlayers({
  editing,
  legacyPlayers,
  invitedPlayers,
  actionKey,
  onRemoveLegacy,
  onRemoveMember,
}: {
  editing: boolean
  legacyPlayers: TeamPlayer[]
  invitedPlayers: DivisionMember[]
  actionKey: string
  onRemoveLegacy: (playerId: string) => void
  onRemoveMember: (member: DivisionMember) => void
}) {
  if (!legacyPlayers.length && !invitedPlayers.length)
    return <p className="mt-5 rounded-xl border border-dashed border-[#31556b] p-4 text-sm text-slate-500">Aún no hay jugadores en esta división.</p>
  return (
    <div className="mt-5 grid gap-3 sm:grid-cols-2">
      {legacyPlayers.map((row) => (
        <PlayerCard
          key={`legacy-${row.player_id}`}
          name={row.player.full_name}
          detail={row.player.position || 'Posición pendiente'}
          profileId={row.player.id}
          editing={editing}
          removing={actionKey === `player-${row.player_id}`}
          onRemove={() => onRemoveLegacy(row.player_id)}
        />
      ))}
      {invitedPlayers.map((member) => (
        <PlayerCard
          key={`member-${member.user_id}`}
          name={member.full_name}
          detail={member.role_label || 'Jugador'}
          profileId={member.user_id}
          avatarUrl={member.avatar_url}
          editing={editing}
          removing={actionKey === `member-${member.user_id}-${member.role}`}
          onRemove={() => onRemoveMember(member)}
        />
      ))}
    </div>
  )
}
