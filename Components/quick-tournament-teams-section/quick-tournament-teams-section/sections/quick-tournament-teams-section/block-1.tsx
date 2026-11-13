import { Search, Users } from 'lucide-react';
import { StyledSelect } from '../../../../styled-select';
import type { QuicktournamentteamssectionVm } from '../../_hooks/use-quick-tournament-teams-section-state';

export function QuicktournamentteamssectionBlock1({ vm }: { vm: QuicktournamentteamssectionVm }) {
  const { divisions, availableTeams, pendingInvitations, maxTeams, canManage, editMode, showAddExisting, setShowAddExisting, showAddNew, setShowAddNew, setShowRemove, teamQuery, setTeamQuery, selectedTeamIds, setSelectedTeamIds, selectedDivisionIds, setSelectedDivisionIds, divisionId, setDivisionId, teamName, setTeamName, teamLogo, setTeamLogo, teamPhone, setTeamPhone, groupedTeams, filteredTeams, hasTeamCapacity, getCompatibleDivisions, submitExistingTeam, submitNewTeam } = vm
  return (
    <>
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[.12em] text-[var(--ax-muted)]">Torneo rápido · no oficial</p>
                <h2 className="font-display text-2xl uppercase leading-none tracking-[.02em] text-[var(--ax-text)] sm:text-[26px]">Equipos y plantillas</h2>
                <p className="mt-1.5 text-[13px] text-[var(--ax-muted)]">Combina equipos registrados con equipos temporales. Los perfiles temporales solo pertenecen a este torneo y pueden ser reclamados después.</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex h-9 items-center rounded-[10px] border border-[var(--ax-line-strong)] px-3.5 text-[13px] font-bold text-[var(--ax-text-secondary)]">{maxTeams ? `${groupedTeams.length}/${maxTeams} equipos` : `${groupedTeams.length} equipos`}</span>
                {canManage && editMode && (
                  <>
                    <button type="button" disabled={!hasTeamCapacity} onClick={() => { setShowAddExisting(!showAddExisting); setShowAddNew(false); setShowRemove(false) }} className="inline-flex cursor-pointer items-center gap-2 rounded-[10px] border border-[var(--ax-accent-line)] px-3.5 py-2 text-[13px] font-bold text-[var(--ax-text)] transition hover:border-[var(--ax-accent-text)] disabled:cursor-not-allowed disabled:opacity-50">
                      <Users size={15} />
                      Invitar equipo
                    </button>
                    <button type="button" disabled={!hasTeamCapacity} onClick={() => { setShowAddNew(!showAddNew); setShowAddExisting(false); setShowRemove(false) }} className="inline-flex cursor-pointer items-center gap-2 rounded-[10px] bg-[var(--ax-accent)] px-3.5 py-2 text-[13px] font-bold text-[var(--ax-bg)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50">
                      <Users size={15} />
                      Añadir equipo no registrado
                    </button>
                  </>
                )}
              </div>
            </div>
      {canManage && editMode && showAddExisting && (
              <form onSubmit={submitExistingTeam} className="rounded-[14px] border border-[var(--ax-accent-line)] bg-[var(--ax-surface)] p-4 sm:p-5 space-y-4">
                <label className="block">
                  <p className="text-[13px] font-bold text-[var(--ax-text)]">Buscar equipo registrado para invitar</p>
                  <div className="relative mt-2">
                    <Search size={16} className="pointer-events-none absolute left-3 top-3.5 text-[var(--ax-muted)]" />
                    <input value={teamQuery} onChange={(event) => setTeamQuery(event.target.value)} placeholder="Nombre, usuario o código AthlonX" className="w-full rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface-raised)] py-3 pl-10 pr-3 text-[var(--ax-text)] outline-none focus:border-[var(--ax-accent-text)]" />
                  </div>
                  {teamQuery && (
                    <div className="mt-2 max-h-48 overflow-y-auto rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface-raised)]">
                      {filteredTeams.map((team) => (
                        <button key={team.id} type="button" onClick={() => { setSelectedTeamIds((current) => current.includes(team.id) ? current : [...current, team.id]); setSelectedDivisionIds((current) => ({ ...current, [team.id]: getCompatibleDivisions(team)[0]?.id || '' })); setTeamQuery('') }} className="block w-full cursor-pointer px-3.5 py-2.5 text-left text-sm text-[var(--ax-text)] transition-[background-color] hover:bg-[var(--ax-hover)]">
                          {team.name}
                          <span className="ml-2 text-xs text-[var(--ax-muted)]">{team.athlonx_code || team.handle || ''}</span>
                        </button>
                      ))}
                      {!filteredTeams.length && <p className="px-3.5 py-3 text-sm text-[var(--ax-muted)]">No se encontraron equipos oficiales.</p>}
                    </div>
                  )}
                </label>
                {selectedTeamIds.length > 0 && <div className="space-y-3 rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface-raised)] p-3">{selectedTeamIds.map((selectedId) => { const team = availableTeams.find((item) => item.id === selectedId); if (!team) return null; const options = getCompatibleDivisions(team); return <div key={selectedId} className="space-y-2.5"><div className="flex items-center justify-between gap-3"><span className="font-semibold text-[var(--ax-text)]">{team.name}</span><button type="button" onClick={() => { setSelectedTeamIds((current) => current.filter((id) => id !== selectedId)); setSelectedDivisionIds((current) => { const next = { ...current }; delete next[selectedId]; return next }) }} className="cursor-pointer text-xs font-bold text-[var(--ax-danger-text)]">Quitar</button></div><StyledSelect label="División" value={selectedDivisionIds[selectedId] || ''} onChange={(value) => setSelectedDivisionIds((current) => ({ ...current, [selectedId]: value }))} options={[{ value: '', label: 'Seleccionar división' }, ...options.map((division) => ({ value: division.id, label: division.name }))]} required /></div> })}</div>}
                <div className="flex flex-col-reverse gap-2 border-t border-[var(--ax-line)] pt-4 sm:flex-row sm:justify-end">
                  <button type="button" onClick={() => setShowAddExisting(false)} className="rounded-[10px] border border-[var(--ax-line)] px-3.5 py-2 text-[13px] font-bold text-[var(--ax-text)] transition hover:bg-[var(--ax-hover)]">Cancelar</button>
                  <button type="submit" disabled={!selectedTeamIds.length || selectedTeamIds.some((selectedId) => !selectedDivisionIds[selectedId])} className="rounded-[10px] bg-[var(--ax-accent)] px-3.5 py-2 text-[13px] font-bold text-[var(--ax-bg)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50">Enviar invitación</button>
                </div>
              </form>
            )}
      {canManage && editMode && showAddNew && (
              <form onSubmit={submitNewTeam} className="rounded-[14px] border border-[var(--ax-accent-line)] bg-[var(--ax-surface)] p-4 sm:p-5 space-y-4">
                <label className="block">
                  <p className="text-[13px] font-bold text-[var(--ax-text)]">Nombre del equipo</p>
                  <input required value={teamName} onChange={(event) => setTeamName(event.target.value)} placeholder="Equipo invitado" className="mt-2 w-full rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface-raised)] px-3.5 py-2.5 text-[var(--ax-text)] outline-none focus:border-[var(--ax-accent-text)]" />
                </label>
                <label className="block">
                  <p className="text-[13px] font-bold text-[var(--ax-text)]">Teléfono</p>
                  <input value={teamPhone} onChange={(event) => setTeamPhone(event.target.value)} placeholder="Opcional" className="mt-2 w-full rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface-raised)] px-3.5 py-2.5 text-[var(--ax-text)] outline-none focus:border-[var(--ax-accent-text)]" />
                </label>
                <label className="block">
                  <p className="text-[13px] font-bold text-[var(--ax-text)]">Imagen del equipo</p>
                  <input type="url" value={teamLogo} onChange={(event) => setTeamLogo(event.target.value)} placeholder="URL de imagen opcional" className="mt-2 w-full rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface-raised)] px-3.5 py-2.5 text-[var(--ax-text)] outline-none focus:border-[var(--ax-accent-text)]" />
                </label>
                <StyledSelect label="División" value={divisionId} onChange={setDivisionId} options={[{ value: '', label: 'Seleccionar división' }, ...divisions.map((division) => ({ value: division.id, label: division.name }))]} required />
                <div className="flex flex-col-reverse gap-2 border-t border-[var(--ax-line)] pt-4 sm:flex-row sm:justify-between sm:items-center">
                  <p className="text-[13px] text-[var(--ax-muted)]">Este equipo será temporal y no aparecerá como equipo oficial.</p>
                  <button type="submit" disabled={!hasTeamCapacity} className="rounded-[10px] bg-[var(--ax-accent)] px-3.5 py-2 text-[13px] font-bold text-[var(--ax-bg)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50">Añadir equipo no registrado</button>
                </div>
              </form>
            )}
      {pendingInvitations.length > 0 && (
              <div className="rounded-[14px] border border-[var(--ax-accent-line)] bg-[var(--ax-surface)] p-4 sm:p-5">
                <h3 className="font-display text-lg uppercase leading-none tracking-[.02em] text-[var(--ax-text)]">Invitaciones pendientes</h3>
                <p className="mt-1.5 text-[13px] text-[var(--ax-muted)]">Equipos a los que se envió invitación y están esperando respuesta.</p>
                <div className="mt-4 space-y-2">
                  {pendingInvitations.map((invitation) => (
                    <div key={`${invitation.team_id}-${invitation.division_id}`} className="flex items-center justify-between gap-3 rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface-raised)] px-3.5 py-2.5">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-[var(--ax-text)]">{invitation.team_name}</p>
                        <p className="mt-0.5 text-xs text-[var(--ax-muted)]">{invitation.division_name} · Invitación enviada</p>
                      </div>
                      <span className="inline-flex shrink-0 rounded-[6px] bg-amber-300/15 px-2 py-1 text-[10px] font-bold uppercase text-amber-300">Pendiente</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
    </>
  )
}
