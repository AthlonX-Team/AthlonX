import { Search } from 'lucide-react'
import { StyledSelect } from '../../../../styled-select'
import type { QuicktournamentteamssectionVm } from '../../_hooks/use-quick-tournament-teams-section-state'

// Invitación de equipos ya registrados: se buscan, se eligen y se les asigna división.
export function QuickExistingTeamForm({ vm }: { vm: QuicktournamentteamssectionVm }) {
  const {
    availableTeams,
    teamQuery,
    setTeamQuery,
    selectedTeamIds,
    setSelectedTeamIds,
    selectedDivisionIds,
    setSelectedDivisionIds,
    filteredTeams,
    getCompatibleDivisions,
    submitExistingTeam,
    setShowAddExisting,
  } = vm
  return (
        <form onSubmit={submitExistingTeam} className="space-y-4 rounded-[14px] border border-[var(--ax-accent-line)] bg-[var(--ax-surface)] p-4 sm:p-5">
          <label className="block">
            <p className="text-[13px] font-bold text-[var(--ax-text)]">Buscar equipo registrado para invitar</p>
            <div className="relative mt-2">
              <Search size={16} className="pointer-events-none absolute left-3 top-3.5 text-[var(--ax-muted)]" />
              <input
                value={teamQuery}
                onChange={(event) => setTeamQuery(event.target.value)}
                placeholder="Nombre, usuario o código AthlonX"
                className="w-full rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface-raised)] py-3 pl-10 pr-3 text-[var(--ax-text)] outline-none focus:border-[var(--ax-accent-text)]"
              />
            </div>
            {teamQuery && (
              <div className="mt-2 max-h-48 overflow-y-auto rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface-raised)]">
                {filteredTeams.map((team) => (
                  <button
                    key={team.id}
                    type="button"
                    onClick={() => {
                      setSelectedTeamIds((current) => (current.includes(team.id) ? current : [...current, team.id]))
                      setSelectedDivisionIds((current) => ({ ...current, [team.id]: getCompatibleDivisions(team)[0]?.id || '' }))
                      setTeamQuery('')
                    }}
                    className="block w-full cursor-pointer px-3.5 py-2.5 text-left text-sm text-[var(--ax-text)] transition-[background-color] hover:bg-[var(--ax-hover)]"
                  >
                    {team.name}
                    <span className="ml-2 text-xs text-[var(--ax-muted)]">{team.athlonx_code || team.handle || ''}</span>
                  </button>
                ))}
                {!filteredTeams.length && <p className="px-3.5 py-3 text-sm text-[var(--ax-muted)]">No se encontraron equipos oficiales.</p>}
              </div>
            )}
          </label>
          {selectedTeamIds.length > 0 && (
            <div className="space-y-3 rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface-raised)] p-3">
              {selectedTeamIds.map((selectedId) => {
                const team = availableTeams.find((item) => item.id === selectedId)
                if (!team) return null
                const options = getCompatibleDivisions(team)
                return (
                  <div key={selectedId} className="space-y-2.5">
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-semibold text-[var(--ax-text)]">{team.name}</span>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedTeamIds((current) => current.filter((id) => id !== selectedId))
                          setSelectedDivisionIds((current) => {
                            const next = { ...current }
                            delete next[selectedId]
                            return next
                          })
                        }}
                        className="cursor-pointer text-xs font-bold text-[var(--ax-danger-text)]"
                      >
                        Quitar
                      </button>
                    </div>
                    <StyledSelect
                      label="División"
                      value={selectedDivisionIds[selectedId] || ''}
                      onChange={(value) => setSelectedDivisionIds((current) => ({ ...current, [selectedId]: value }))}
                      options={[{ value: '', label: 'Seleccionar división' }, ...options.map((division) => ({ value: division.id, label: division.name }))]}
                      required
                    />
                  </div>
                )
              })}
            </div>
          )}
          <div className="flex flex-col-reverse gap-2 border-t border-[var(--ax-line)] pt-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => setShowAddExisting(false)}
              className="rounded-[10px] border border-[var(--ax-line)] px-3.5 py-2 text-[13px] font-bold text-[var(--ax-text)] transition hover:bg-[var(--ax-hover)]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={!selectedTeamIds.length || selectedTeamIds.some((selectedId) => !selectedDivisionIds[selectedId])}
              className="rounded-[10px] bg-[var(--ax-accent)] px-3.5 py-2 text-[13px] font-bold text-[var(--ax-bg)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Enviar invitación
            </button>
          </div>
        </form>
  )
}
