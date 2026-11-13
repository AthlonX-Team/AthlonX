'use client'

import { Search } from 'lucide-react'
import { StyledSelect } from '../../../../../../Components/styled-select'
import { Division, TeamSummary } from '../_lib/types'

type AddFormProps = {
  teamQuery: string
  setTeamQuery: (value: string) => void
  filteredTeams: TeamSummary[]
  selectedTeamIds: string[]
  setSelectedTeamIds: (update: (current: string[]) => string[]) => void
  selectedDivisionIds: Record<string, string>
  setSelectedDivisionIds: (update: (current: Record<string, string>) => Record<string, string>) => void
  availableTeams: TeamSummary[]
  getCompatibleDivisions: (team: TeamSummary) => Division[]
  onSubmit: () => void
}

// Formulario para invitar equipos registrados: buscar, elegir y asignar división a cada uno.
export function TeamsAddForm({
  teamQuery,
  setTeamQuery,
  filteredTeams,
  selectedTeamIds,
  setSelectedTeamIds,
  selectedDivisionIds,
  setSelectedDivisionIds,
  availableTeams,
  getCompatibleDivisions,
  onSubmit,
}: AddFormProps) {
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        onSubmit()
      }}
      className="mt-5 grid gap-3 rounded-[5px] border border-[#b4ff45]/30 bg-[#b4ff45]/5 p-4 sm:grid-cols-[1fr_1fr_auto]"
    >
      <label className="text-sm font-semibold sm:col-span-2">
        Buscar equipo registrado
        <div className="relative mt-2">
          <Search size={17} className="pointer-events-none absolute left-3 top-3.5 text-slate-400" />
          <input
            value={teamQuery}
            onChange={(event) => setTeamQuery(event.target.value)}
            placeholder="Nombre, @usuario o código AthlonX"
            className="w-full rounded-[5px] border border-[#31556b] bg-[#0d2232] py-3 pl-10 pr-3 outline-none focus:border-[#b4ff45]"
          />
        </div>
        {teamQuery && (
          <div className="mt-2 max-h-40 overflow-y-auto rounded-[5px] border border-[#31556b] bg-[#0d2232]">
            {filteredTeams.map((team) => (
              <button
                key={team.id}
                type="button"
                onClick={() => {
                  setSelectedTeamIds((current) => (current.includes(team.id) ? current : [...current, team.id]))
                  setSelectedDivisionIds((current) => ({ ...current, [team.id]: getCompatibleDivisions(team)[0]?.id || '' }))
                  setTeamQuery('')
                }}
                className={`block w-full cursor-pointer px-3 py-2 text-left text-sm hover:bg-[#b4ff45]/10 ${selectedTeamIds.includes(team.id) ? 'bg-[#b4ff45]/10 text-[#dfffba]' : 'text-slate-200'}`}
              >
                {team.name}
                <span className="ml-2 text-xs text-slate-500">{team.athlonx_code || team.handle || ''}</span>
              </button>
            ))}
            {!filteredTeams.length && <p className="px-3 py-3 text-sm text-slate-500">No se encontraron equipos.</p>}
          </div>
        )}
      </label>
      {selectedTeamIds.length > 0 && (
        <div className="mt-4 space-y-2">
          {selectedTeamIds.map((selectedId) => {
            const team = availableTeams.find((item) => item.id === selectedId)
            if (!team) return null
            const options = getCompatibleDivisions(team)
            return (
              <div key={selectedId} className="rounded-[5px] border border-[#31556b] bg-[#0d2232] p-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-semibold">{team.name}</span>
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
                    className="cursor-pointer text-xs font-bold text-[#ff9ca5]"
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
      <button
        type="submit"
        disabled={!selectedTeamIds.length || selectedTeamIds.some((selectedId) => !selectedDivisionIds[selectedId])}
        className="self-end rounded-[5px] bg-[#b4ff45] px-4 py-3 font-bold text-[#07131e] disabled:cursor-not-allowed disabled:opacity-50"
      >
        Enviar invitación
      </button>
    </form>
  )
}
