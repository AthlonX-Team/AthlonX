'use client'

import { Plus, X } from 'lucide-react'
import { Button, Select } from '../../../mi-equipo/ui'
import type { LeagueVm } from './use-league-generator'

// Modo manual: se elige la división y los dos equipos de cada enfrentamiento de la fecha.
export function LeagueConfigManual({ vm }: { vm: LeagueVm }) {
  return (
    <>
      <Select
        label="División"
        value={vm.manualDivisionId}
        onChange={(value) => {
          vm.setManualDivisionId(value)
          vm.setLocalTeamId('')
          vm.setVisitorTeamId('')
        }}
        options={vm.divisions.map((division) => ({ value: division.id, label: division.name }))}
      />
      <div className="grid grid-cols-2 gap-3">
        <Select
          label="Local"
          value={vm.localTeamId}
          onChange={vm.setLocalTeamId}
          placeholder="Elegir"
          options={vm.teams.filter((team) => team.division_id === vm.manualDivisionId).map((team) => ({ value: team.id, label: team.name }))}
        />
        <Select
          label="Visitante"
          value={vm.visitorTeamId}
          onChange={vm.setVisitorTeamId}
          placeholder="Elegir"
          options={vm.teams.filter((team) => team.division_id === vm.manualDivisionId && team.id !== vm.localTeamId).map((team) => ({ value: team.id, label: team.name }))}
        />
      </div>
      <Button icon={Plus} onClick={vm.addManual} disabled={!vm.localTeamId || !vm.visitorTeamId} className="w-full">
        Agregar enfrentamiento
      </Button>
      {vm.manualPairings.length > 0 && (
        <ul className="divide-y divide-[var(--ax-line)] rounded-[14px] border border-[var(--ax-line)]">
          {vm.manualPairings.map((pairing, index) => (
            <li key={`${pairing.localTeamId}-${pairing.visitorTeamId}-${index}`} className="flex items-center gap-2 px-3 py-2 text-sm">
              <span className="min-w-0 flex-1 truncate font-medium text-[var(--ax-text)]">
                {vm.teamName(pairing.localTeamId)} <span className="px-1 text-[var(--ax-muted)]">vs</span> {vm.teamName(pairing.visitorTeamId)}
              </span>
              <button
                type="button"
                onClick={() => vm.setManualPairings((current) => current.filter((_, itemIndex) => itemIndex !== index))}
                aria-label="Quitar enfrentamiento"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[var(--ax-muted)] hover:bg-[var(--ax-danger-soft)] hover:text-[var(--ax-danger-text)]"
              >
                <X size={15} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
