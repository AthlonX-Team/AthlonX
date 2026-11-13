'use client'

import { Search } from 'lucide-react'
import { InfoRow } from './modals-and-shell'
import type { FixturesVm } from '../_hooks/use-fixtures-section'

// Configuración de la generación: partidos por división, búsqueda de equipos y enfrentamientos manuales.
export function FixturesGeneratorPanel({ vm }: { vm: FixturesVm }) {
  const { mode, automaticConfigs, divisionRows, teams, selectedTeamIds, matchesPerDivision, setMatchesPerDivision, editError, query, setQuery, filteredTeams, toggleTeam } = vm
  return (
    <>
      {mode === 'automatic' && (
        <div className="mt-6 rounded-[5px] border border-[#b4ff45]/30 bg-[#b4ff45]/5 p-4">
          <p className="text-sm font-bold text-[#dfffba]">Partidos por división en esta fecha</p>
          <p className="mt-1 text-xs text-slate-400">Define cuántos enfrentamientos se crearán por división.</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {divisionRows.map((division) => {
              const count = teams.filter((team) => team.division_id === division.id && selectedTeamIds.includes(team.id)).length
              const maximum = Math.floor(count / 2)
              return (
                <label key={division.id} className="rounded-[5px] border border-[#31556b] bg-[#07131e] p-3 text-sm font-semibold">
                  <span className="flex justify-between">
                    <span>{division.name}</span>
                    <span className="text-xs font-normal text-slate-500">Máximo: {maximum}</span>
                  </span>
                  <input
                    type="number"
                    min="0"
                    max={maximum}
                    value={matchesPerDivision[division.id] ?? String(maximum)}
                    onChange={(event) => setMatchesPerDivision((current) => ({ ...current, [division.id]: event.target.value }))}
                    className="mt-2 w-full rounded-[5px] border border-[#31556b] bg-[#0d2232] px-3 py-2 outline-none focus:border-[#b4ff45]"
                  />
                </label>
              )
            })}
          </div>
        </div>
      )}
      {editError && (
        <p role="alert" className="mt-4 rounded-[5px] border border-[#ff7d88]/40 bg-[#ff7d88]/10 p-3 text-sm text-[#ffb0b7]">
          {editError}
        </p>
      )}
      <div className="mt-6 rounded-[5px] border border-[#31556b] bg-[#07131e] p-4">
        <label className="block text-sm font-semibold">
          Buscar equipos
          <div className="relative mt-2">
            <Search size={17} className="pointer-events-none absolute left-3 top-3.5 text-slate-400" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Nombre, @usuario o código AthlonX"
              className="w-full rounded-[5px] border border-[#31556b] bg-[#0d2232] py-3 pl-10 pr-3 outline-none focus:border-[#b4ff45]"
            />
          </div>
        </label>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {filteredTeams.map((team) => (
            <label
              key={team.id}
              className={`flex cursor-pointer items-center gap-3 rounded-[5px] border px-3 py-3 text-sm ${
                selectedTeamIds.includes(team.id) ? 'border-[#b4ff45]/60 bg-[#b4ff45]/10' : 'border-white/10'
              }`}
            >
              <input type="checkbox" checked={selectedTeamIds.includes(team.id)} onChange={() => toggleTeam(team.id)} className="accent-[#b4ff45]" />
              <span className="min-w-0 flex-1 truncate">{team.name}</span>
              <span className="text-xs text-slate-500">{team.divisions.join(' · ')}</span>
            </label>
          ))}
        </div>
      </div>
      {mode === 'manual' && <FixturesManualPairings vm={vm} />}
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <InfoRow label="Fechas generadas" value={String(vm.dates.length)} />
        <InfoRow label="Equipos seleccionados" value={String(selectedTeamIds.length)} />
        <InfoRow label="Estado" value={vm.tournament.status === 'finished' ? 'Torneo finalizado' : 'Configuración abierta'} />
      </div>
    </>
  )
}

// Enfrentamientos manuales: elegir división, local y visitante, y la lista de los agregados.
function FixturesManualPairings({ vm }: { vm: FixturesVm }) {
  const {
    teams,
    divisionRows,
    manualDivisionId,
    setManualDivisionId,
    localTeamId,
    setLocalTeamId,
    visitorTeamId,
    setVisitorTeamId,
    divisionTeams,
    addManualPairing,
    manualPairings,
    setManualPairings,
  } = vm
  return (
    <div className="mt-6 rounded-[5px] border border-[#31556b] bg-[#07131e] p-4">
      <p className="text-sm font-bold text-[#dfffba]">Partidos manuales</p>
      <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_1fr_1fr_auto]">
        <select
          value={manualDivisionId}
          onChange={(event) => {
            setManualDivisionId(event.target.value)
            setLocalTeamId('')
            setVisitorTeamId('')
          }}
          className="rounded-[5px] border border-[#31556b] bg-[#0d2232] px-3 py-3"
        >
          <option value="">División</option>
          {divisionRows.map((division) => (
            <option key={division.id} value={division.id}>
              {division.name}
            </option>
          ))}
        </select>
        <select value={localTeamId} onChange={(event) => setLocalTeamId(event.target.value)} className="rounded-[5px] border border-[#31556b] bg-[#0d2232] px-3 py-3">
          <option value="">Local</option>
          {divisionTeams.map((team) => (
            <option key={team.id} value={team.id}>
              {team.name}
            </option>
          ))}
        </select>
        <select value={visitorTeamId} onChange={(event) => setVisitorTeamId(event.target.value)} className="rounded-[5px] border border-[#31556b] bg-[#0d2232] px-3 py-3">
          <option value="">Visitante</option>
          {divisionTeams
            .filter((team) => team.id !== localTeamId)
            .map((team) => (
              <option key={team.id} value={team.id}>
                {team.name}
              </option>
            ))}
        </select>
        <button type="button" onClick={addManualPairing} className="rounded-[5px] border border-[#b4ff45] px-4 py-3 font-bold text-[#dfffba]">
          Agregar
        </button>
      </div>
      <div className="mt-4 space-y-2">
        {manualPairings.map((pairing, index) => (
          <div key={`${pairing.localTeamId}-${pairing.visitorTeamId}-${index}`} className="flex justify-between rounded-[5px] border border-white/10 px-3 py-2 text-sm">
            <span>
              {teams.find((team) => team.id === pairing.localTeamId)?.name} vs {teams.find((team) => team.id === pairing.visitorTeamId)?.name}
            </span>
            <button type="button" onClick={() => setManualPairings((current) => current.filter((_, itemIndex) => itemIndex !== index))} className="text-[#ff9ca5]">
              Quitar
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
