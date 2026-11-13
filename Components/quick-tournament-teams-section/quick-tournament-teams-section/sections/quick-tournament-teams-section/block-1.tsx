import { Users } from 'lucide-react'
import { cx } from '../../../../mi-equipo/ui'
import { QuickExistingTeamForm } from './quick-existing-team-form'
import { QuickPendingInvitations } from './quick-pending-invitations'
import { StyledSelect } from '../../../../styled-select'
import type { QuicktournamentteamssectionVm } from '../../_hooks/use-quick-tournament-teams-section-state'

export function QuicktournamentteamssectionBlock1({ vm }: { vm: QuicktournamentteamssectionVm }) {
  const {
    divisions,
    pendingInvitations,
    maxTeams,
    canManage,
    editMode,
    showAddExisting,
    setShowAddExisting,
    showAddNew,
    setShowAddNew,
    setShowRemove,
    divisionId,
    setDivisionId,
    teamName,
    setTeamName,
    teamLogo,
    setTeamLogo,
    teamPhone,
    setTeamPhone,
    groupedTeams,
    hasTeamCapacity,
    submitNewTeam,
  } = vm
  const inputClass = 'w-full rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface-raised)] px-3.5 py-2.5 text-[var(--ax-text)] outline-none focus:border-[var(--ax-accent-text)]'
  return (
    <>
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[.12em] text-[var(--ax-muted)]">Torneo rápido · no oficial</p>
          <h2 className="font-display text-2xl uppercase leading-none tracking-[.02em] text-[var(--ax-text)] sm:text-[26px]">Equipos y plantillas</h2>
          <p className="mt-1.5 text-[13px] text-[var(--ax-muted)]">
            Combina equipos registrados con equipos temporales. Los perfiles temporales solo pertenecen a este torneo y pueden ser reclamados después.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex h-9 items-center rounded-[10px] border border-[var(--ax-line-strong)] px-3.5 text-[13px] font-bold text-[var(--ax-text-secondary)]">
            {maxTeams ? `${groupedTeams.length}/${maxTeams} equipos` : `${groupedTeams.length} equipos`}
          </span>
          {canManage && editMode && (
            <>
              <button
                type="button"
                disabled={!hasTeamCapacity}
                onClick={() => {
                  setShowAddExisting(!showAddExisting)
                  setShowAddNew(false)
                  setShowRemove(false)
                }}
                className={cx(
                  'inline-flex cursor-pointer items-center gap-2 rounded-[10px] border border-[var(--ax-accent-line)] px-3.5 py-2 text-[13px] font-bold text-[var(--ax-text)]',
                  'transition hover:border-[var(--ax-accent-text)] disabled:cursor-not-allowed disabled:opacity-50'
                )}
              >
                <Users size={15} />
                Invitar equipo
              </button>
              <button
                type="button"
                disabled={!hasTeamCapacity}
                onClick={() => {
                  setShowAddNew(!showAddNew)
                  setShowAddExisting(false)
                  setShowRemove(false)
                }}
                className={cx(
                  'inline-flex cursor-pointer items-center gap-2 rounded-[10px] bg-[var(--ax-accent)] px-3.5 py-2 text-[13px] font-bold text-[var(--ax-bg)]',
                  'transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50'
                )}
              >
                <Users size={15} />
                Añadir equipo no registrado
              </button>
            </>
          )}
        </div>
      </div>
      {canManage && editMode && showAddExisting && <QuickExistingTeamForm vm={vm} />}
      {canManage && editMode && showAddNew && (
        <form onSubmit={submitNewTeam} className="space-y-4 rounded-[14px] border border-[var(--ax-accent-line)] bg-[var(--ax-surface)] p-4 sm:p-5">
          <label className="block">
            <p className="text-[13px] font-bold text-[var(--ax-text)]">Nombre del equipo</p>
            <input required value={teamName} onChange={(event) => setTeamName(event.target.value)} placeholder="Equipo invitado" className={`mt-2 ${inputClass}`} />
          </label>
          <label className="block">
            <p className="text-[13px] font-bold text-[var(--ax-text)]">Teléfono</p>
            <input value={teamPhone} onChange={(event) => setTeamPhone(event.target.value)} placeholder="Opcional" className={`mt-2 ${inputClass}`} />
          </label>
          <label className="block">
            <p className="text-[13px] font-bold text-[var(--ax-text)]">Imagen del equipo</p>
            <input type="url" value={teamLogo} onChange={(event) => setTeamLogo(event.target.value)} placeholder="URL de imagen opcional" className={`mt-2 ${inputClass}`} />
          </label>
          <StyledSelect
            label="División"
            value={divisionId}
            onChange={setDivisionId}
            options={[{ value: '', label: 'Seleccionar división' }, ...divisions.map((division) => ({ value: division.id, label: division.name }))]}
            required
          />
          <div className="flex flex-col-reverse gap-2 border-t border-[var(--ax-line)] pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[13px] text-[var(--ax-muted)]">Este equipo será temporal y no aparecerá como equipo oficial.</p>
            <button
              type="submit"
              disabled={!hasTeamCapacity}
              className="rounded-[10px] bg-[var(--ax-accent)] px-3.5 py-2 text-[13px] font-bold text-[var(--ax-bg)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Añadir equipo no registrado
            </button>
          </div>
        </form>
      )}
      <QuickPendingInvitations invitations={pendingInvitations} />
    </>
  )
}
