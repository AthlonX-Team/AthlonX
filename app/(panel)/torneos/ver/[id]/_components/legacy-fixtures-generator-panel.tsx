'use client'

import type { LegacyFixturesVm } from '../_hooks/use-legacy-fixtures-section'

// Partidos por división para la generación automática, y el aviso de error si hay uno.
export function LegacyFixturesGeneratorPanel({ vm }: { vm: LegacyFixturesVm }) {
  const { mode, divisionRows, teams, selectedTeamIds, matchesPerDivision, setMatchesPerDivision, editError } = vm
  return (
    <>
      {mode === 'automatic' && (
        <div className="mt-6 rounded-[5px] border border-[#b4ff45]/30 bg-[#b4ff45]/5 p-4">
          <div>
            <p className="text-sm font-bold text-[#dfffba]">Partidos por división en esta fecha</p>
            <p className="mt-1 text-xs text-slate-400">Define cuántos enfrentamientos se crearán por división. Cada equipo solo puede jugar una vez en la misma fecha.</p>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {divisionRows.map((division) => {
              const selectedCount = teams.filter((team) => team.division_id === division.id && selectedTeamIds.includes(team.id)).length
              const maximumMatches = Math.floor(selectedCount / 2)
              return (
                <label key={division.id} className="rounded-[5px] border border-[#31556b] bg-[#07131e] p-3 text-sm font-semibold">
                  <span className="flex items-center justify-between gap-3">
                    <span>{division.name}</span>
                    <span className="text-xs font-normal text-slate-500">Máximo: {maximumMatches}</span>
                  </span>
                  <input
                    type="number"
                    min="0"
                    max={maximumMatches}
                    value={matchesPerDivision[division.id] ?? String(maximumMatches)}
                    onChange={(event) => setMatchesPerDivision((current) => ({ ...current, [division.id]: event.target.value }))}
                    className="mt-2 w-full rounded-[5px] border border-[#31556b] bg-[#0d2232] px-3 py-2 text-white outline-none focus:border-[#b4ff45]"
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
    </>
  )
}
