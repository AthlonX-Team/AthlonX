import { ChevronDown, Pencil, UserPlus } from 'lucide-react'
import { Fragment, useState } from 'react'
import { Button, cx } from '../../../../mi-equipo/ui'
import { PlayerRoleIcon } from '../../../../player-role-icon'
import type { QuicktournamentteamssectionVm } from '../../_hooks/use-quick-tournament-teams-section-state'
import { QuickPlayerForm } from './quick-player-form'
import { QuickPlayerEditForm, QuickTeamEditForm } from './quick-roster-edit-form'

// Tarjeta de un equipo inscrito: encabezado desplegable, plantilla y acciones de organizador.
export function QuickTeamCard({ vm, team, tournamentId }: { vm: QuicktournamentteamssectionVm; team: QuicktournamentteamssectionVm['groupedTeams'][number]; tournamentId: string }) {
  const {
    rosters, officialPlayerId, canManage, editMode, currentUserId, onRemoveTeam, onClaimGuestPlayer,
    onNumberRequest, expanded, setExpanded, playerTeamId, setPlayerTeamId, setPlayerMode, maxRosterSize,
    inferredRule, positionOptions, onEditTeam, onEditPlayer, resetPlayerForm,
  } = vm
  const [editing, setEditing] = useState<'team' | { playerId: string } | null>(null)
  const canEdit = canManage && editMode
  const canEditTeam = canEdit && !team.is_official && team.temporary_tournament_id === tournamentId
  const isExpanded = expanded.includes(team.id)
  const teamRoster = rosters.filter((player) => player.team_id === team.id)
  const playerFormOpen = playerTeamId === team.id
  const toggleExpanded = () => setExpanded((current) => (current.includes(team.id) ? current.filter((id) => id !== team.id) : [...current, team.id]))
  const closeEdit = () => setEditing((current) => current === editing ? null : current)
  function startEdit(target: NonNullable<typeof editing>) {
    if (playerFormOpen) resetPlayerForm()
    setEditing(target)
  }

  return (
    <div className="rounded-[14px] border border-[var(--ax-line)] bg-[var(--ax-surface)]">
      <button
        type="button"
        aria-expanded={isExpanded}
        onClick={toggleExpanded}
        className="flex w-full cursor-pointer items-center gap-3 rounded-[14px] px-4 py-3 text-left transition-[background-color] hover:bg-[var(--ax-hover)] sm:px-5 sm:py-4"
      >
        <span
          className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface-raised)] font-bold text-[var(--ax-text)]"
        >
          {team.logo_url ? <img src={team.logo_url} alt="" className="h-full w-full object-cover" /> : team.name.slice(0, 1).toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="truncate font-semibold text-[var(--ax-text)]">{team.name}</p>
            <span
              className={cx(
                'rounded-[6px] px-2 py-1 text-[10px] font-bold uppercase',
                team.is_official === false ? 'bg-amber-300/15 text-amber-300' : 'bg-[var(--ax-accent)]/15 text-[var(--ax-accent)]'
              )}
            >
              {team.is_official === false ? 'No oficial' : 'Registrado'}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-[var(--ax-muted)]">
            {team.divisions.join(' · ')} · {team.athlonx_code || 'Temporal'} · {teamRoster.length} atletas
          </p>
        </div>
        <ChevronDown size={18} className={`shrink-0 text-[var(--ax-accent)] transition ${isExpanded ? 'rotate-180' : ''}`} />
      </button>

      {isExpanded && (
        <div className="border-t border-[var(--ax-line)] px-4 py-4 sm:px-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-[11px] font-bold uppercase tracking-[.12em] text-[var(--ax-muted)]">Plantilla del equipo</p>
            {canEdit && (!maxRosterSize || teamRoster.length < maxRosterSize) && (
              <button
                type="button"
                onClick={() => {
                  setEditing(null)
                  setPlayerTeamId(playerFormOpen ? '' : team.id)
                  setPlayerMode('new')
                }}
                className="inline-flex cursor-pointer items-center gap-2 rounded-[10px] bg-[var(--ax-accent)] px-3.5 py-2 text-[13px] font-bold text-[var(--ax-bg)] transition hover:opacity-90"
              >
                <UserPlus size={15} />
                Añadir jugador
              </button>
            )}
            {maxRosterSize && (
              <span className="text-[13px] text-[var(--ax-muted)]">
                {teamRoster.length} / {maxRosterSize} jugadores
              </span>
            )}
            {inferredRule?.players_on_field ? <span className="text-[13px] text-[var(--ax-muted)]">En cancha: {inferredRule.players_on_field}</span> : null}
          </div>

          {playerFormOpen && <QuickPlayerForm vm={vm} />}

          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {teamRoster.map((player) => {
              const canEditPlayer = canEdit && !player.is_official && !player.claimed_player_id && player.temporary_tournament_id === tournamentId
              const isEditingPlayer = canEditPlayer && typeof editing === 'object' && editing?.playerId === player.player_id
              return (
                <Fragment key={player.player_id}>
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface-raised)] px-3.5 py-2.5 text-sm">
                    <div className="min-w-0">
                      <p className="break-words font-semibold text-[var(--ax-text)]">{player.full_name}</p>
                      <p className="mt-1 flex items-center gap-2 text-xs text-[var(--ax-muted)]">
                        <PlayerRoleIcon position={player.position} />
                        {player.position || 'Posición pendiente'} · {player.is_official ? 'Perfil registrado' : player.claimed_player_id ? 'Perfil reclamado' : 'Perfil temporal'}
                      </p>
                    </div>
                    <span className="flex flex-wrap items-center gap-2 text-xs text-[var(--ax-muted)]">
                      #{player.shirt_number ?? '--'}
                      {canEditPlayer && (
                        <Button
                          variant="ghost"
                          size="sm"
                          icon={Pencil}
                          className="px-2"
                          aria-label={`Editar a ${player.full_name}`}
                          aria-expanded={isEditingPlayer}
                          onClick={() => startEdit({ playerId: player.player_id })}
                        >
                          Editar
                        </Button>
                      )}
                      {!player.is_official && !player.claimed_player_id && officialPlayerId && (
                        <button
                          type="button"
                          onClick={() => onClaimGuestPlayer(player.player_id, player.full_name)}
                          className="cursor-pointer rounded-[8px] border border-[var(--ax-accent)]/50 px-2 py-1 text-[13px] font-bold text-[var(--ax-accent)] transition hover:bg-[var(--ax-accent)]/10"
                        >
                          Reclamar perfil
                        </button>
                      )}
                      {player.user_id === currentUserId && (
                        <button
                          type="button"
                          onClick={() => onNumberRequest({ teamId: team.id, playerId: player.player_id, playerName: player.full_name, currentNumber: player.shirt_number })}
                          className="cursor-pointer rounded-[8px] border border-[var(--ax-line-strong)] px-2 py-1 text-[13px] font-bold text-[var(--ax-text)] transition hover:bg-[var(--ax-hover)]"
                        >
                          Cambiar
                        </button>
                      )}
                    </span>
                  </div>
                  {isEditingPlayer && (
                    <div className="sm:col-span-2">
                      <QuickPlayerEditForm
                        player={player}
                        positionOptions={positionOptions}
                        onSave={(values) => onEditPlayer(team.id, player.player_id, values)}
                        onClose={closeEdit}
                      />
                    </div>
                  )}
                </Fragment>
              )
            })}
            {!teamRoster.length && <p className="text-sm text-[var(--ax-muted)]">Plantilla pendiente.</p>}
          </div>
        </div>
      )}

      {canEdit && (
        <div className="space-y-3 border-t border-[var(--ax-line)] px-4 pb-4 pt-3 sm:px-5">
          <div className="flex flex-wrap gap-2">
            {canEditTeam && (
              <Button icon={Pencil} size="sm" aria-expanded={editing === 'team'} onClick={() => startEdit('team')}>Editar equipo</Button>
            )}
            <Button variant="danger" size="sm" onClick={() => onRemoveTeam(team)}>Expulsar del torneo</Button>
          </div>
          {canEditTeam && editing === 'team' && (
            <QuickTeamEditForm team={team} tournamentId={tournamentId} onSave={(values) => onEditTeam(team.id, values)} onClose={closeEdit} />
          )}
        </div>
      )}
    </div>
  )
}
