'use client'

import { Check, X } from 'lucide-react'
import type { FixtureGroup, FixturesVm } from '../_hooks/use-fixtures-section'

// Enfrentamientos nuevos de una fecha en edición, y el botón para guardar los cambios de la fecha.
export function FixtureNewMatches({
  vm,
  fixture,
  rows,
  visibleMatches,
  deletedForDate,
  startDate,
}: {
  vm: FixturesVm
  fixture: FixtureGroup
  rows: FixturesVm['draftNewMatches'][string]
  visibleMatches: FixturesVm['fixtureMatches']
  deletedForDate: string[]
  startDate: string | null
}) {
  const { divisionRows, teams, setDraftNewMatches, addNewMatch, draftDates, draftTimes, draftPairs, saveDate, draftNewMatches } = vm
  const hasChanges =
    draftNewMatches[String(fixture.date)]?.length ||
    deletedForDate.length ||
    draftDates[String(fixture.date)] !== (fixture.matches[0]?.calendar_date || startDate || '') ||
    visibleMatches.some(
      (match) =>
        (draftTimes[match.id] || '') !== (match.scheduled_time || '') ||
        (draftPairs[match.id]?.localTeamId || match.local_team_id) !== match.local_team_id ||
        (draftPairs[match.id]?.visitorTeamId || match.visitor_team_id) !== match.visitor_team_id
    )
  return (
    <div className="mt-4 space-y-3 border-t border-white/10 pt-4">
      <p className="text-sm font-bold text-[#dfffba]">Nuevos enfrentamientos</p>
      {rows.map((row, index) => {
        const options = teams.filter((team) => team.division_id === row.divisionId)
        const updateRow = (patch: Partial<typeof row>) =>
          setDraftNewMatches((current) => ({
            ...current,
            [String(fixture.date)]: (current[String(fixture.date)] || []).map((item, itemIndex) => (itemIndex === index ? { ...item, ...patch } : item)),
          }))
        return (
          <div key={`${fixture.date}-new-${index}`} className="grid gap-2 sm:grid-cols-[1fr_1fr_1fr_auto]">
            <select
              value={row.divisionId}
              onChange={(event) => updateRow({ divisionId: event.target.value, localTeamId: '', visitorTeamId: '' })}
              className="rounded-[5px] border border-[#31556b] bg-[#07131e] px-2 py-2 text-sm text-slate-200"
            >
              {divisionRows.map((division) => (
                <option key={division.id} value={division.id}>
                  {division.name}
                </option>
              ))}
            </select>
            <select
              value={row.localTeamId}
              onChange={(event) => updateRow({ localTeamId: event.target.value })}
              className="rounded-[5px] border border-[#31556b] bg-[#07131e] px-2 py-2 text-sm text-slate-200"
            >
              <option value="">Local</option>
              {options.map((team) => (
                <option key={team.id} value={team.id}>
                  {team.name}
                </option>
              ))}
            </select>
            <select
              value={row.visitorTeamId}
              onChange={(event) => updateRow({ visitorTeamId: event.target.value })}
              className="rounded-[5px] border border-[#31556b] bg-[#07131e] px-2 py-2 text-sm text-slate-200"
            >
              <option value="">Visitante</option>
              {options
                .filter((team) => team.id !== row.localTeamId)
                .map((team) => (
                  <option key={team.id} value={team.id}>
                    {team.name}
                  </option>
                ))}
            </select>
            <button
              type="button"
              onClick={() => setDraftNewMatches((current) => ({ ...current, [String(fixture.date)]: (current[String(fixture.date)] || []).filter((_, itemIndex) => itemIndex !== index) }))}
              className="rounded-[5px] border border-[#ff7d88]/50 px-2 py-2 text-[#ffb0b7]"
            >
              <X size={15} />
            </button>
            <input
              type="time"
              value={row.scheduledTime}
              onChange={(event) => updateRow({ scheduledTime: event.target.value })}
              className="rounded-[5px] border border-[#31556b] bg-[#07131e] px-2 py-2 text-sm text-slate-200 sm:col-span-3"
            />
          </div>
        )
      })}
      <div className="flex flex-wrap justify-between gap-3">
        <button type="button" onClick={() => addNewMatch(fixture.date)} className="rounded-[5px] border border-[#b4ff45]/60 px-3 py-2 text-sm font-bold text-[#dfffba]">
          Agregar enfrentamiento
        </button>
        {hasChanges && (
          <button type="button" onClick={() => saveDate(fixture.date)} className="inline-flex items-center gap-2 rounded-[5px] bg-[#b4ff45] px-4 py-2 text-sm font-bold text-[#07131e]">
            <Check size={16} />
            Guardar cambios
          </button>
        )}
      </div>
    </div>
  )
}
