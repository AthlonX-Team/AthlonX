import { ChevronDown, UserPlus } from 'lucide-react'
import { cx } from '../../../../mi-equipo/ui'
import { PlayerRoleIcon } from '../../../../player-role-icon'
import type { QuicktournamentteamssectionVm } from '../../_hooks/use-quick-tournament-teams-section-state'
import { QuickPlayerForm } from './quick-player-form'

// Tarjeta de un equipo inscrito: encabezado desplegable, plantilla y acciones de organizador.
export function QuickTeamCard({ vm, team }: { vm: QuicktournamentteamssectionVm; team: QuicktournamentteamssectionVm['groupedTeams'][number] }) {
  const {
    rosters, officialPlayerId, canManage, editMode, currentUserId, onRemoveTeam, onClaimGuestPlayer,
    onNumberRequest, expanded, setExpanded, playerTeamId, setPlayerTeamId, setPlayerMode, maxRosterSize,
    inferredRule
  } = vm
  const isExpanded = expanded.includes(team.id)
  const teamRoster = rosters.filter((player) => player.team_id === team.id)
  const playerFormOpen = playerTeamId === team.id
  const toggleExpanded = () => setExpanded((current) => (current.includes(team.id) ? current.filter((id) => id !== team.id) : [...current, team.id]))

  return (
    <div className="overflow-hidden rounded-[14px] border border-[var(--ax-line)] bg-[var(--ax-surface)]">
      <button
        type="button"
        aria-expanded={isExpanded}
        onClick={toggleExpanded}
        className="flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-left transition-[background-color] hover:bg-[var(--ax-hover)] sm:px-5 sm:py-4"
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
            {canManage && editMode && (!maxRosterSize || teamRoster.length < maxRosterSize) && (
              <button
                type="button"
                onClick={() => {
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
            {teamRoster.map((player) => (
              <div key={player.player_id} className="flex items-center justify-between gap-3 rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface-raised)] px-3.5 py-2.5 text-sm">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-[var(--ax-text)]">{player.full_name}</p>
                  <p className="mt-1 flex items-center gap-2 text-xs text-[var(--ax-muted)]">
                    <PlayerRoleIcon position={player.position} />
                    {player.position || 'Posición pendiente'} · {player.is_official ? 'Perfil registrado' : player.claimed_player_id ? 'Perfil reclamado' : 'Perfil temporal'}
                  </p>
                </div>
                <span className="flex shrink-0 items-center gap-2 text-xs text-[var(--ax-muted)]">
                  #{player.shirt_number ?? '--'}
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
                      className="cursor-pointer rounded-[8px] border border-[var(--ax-line)] px-2 py-1 text-[13px] font-bold text-[var(--ax-text)] transition hover:bg-[var(--ax-hover)]"
                    >
                      Cambiar
                    </button>
                  )}
                </span>
              </div>
            ))}
            {!teamRoster.length && <p className="text-sm text-[var(--ax-muted)]">Plantilla pendiente.</p>}
          </div>
        </div>
      )}

      {canManage && editMode && (
        <div className="border-t border-[var(--ax-line)] px-4 pb-4 pt-3 sm:px-5">
          <button
            type="button"
            onClick={() => onRemoveTeam(team)}
            className="rounded-[10px] border border-[var(--ax-danger-line)] px-3.5 py-2 text-[13px] font-bold text-[var(--ax-danger-text)] transition hover:bg-[var(--ax-danger-text)]/10"
          >
            Expulsar del torneo
          </button>
        </div>
      )}
    </div>
  )
}
