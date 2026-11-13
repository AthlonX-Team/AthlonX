
import { UserPlus } from 'lucide-react';
import { StyledSelect } from '../../../../../../Components/styled-select';
import type { PlayersVm } from '../../_hooks/players-vm';

export function PlayersHeaderBar({ vm }: { vm: PlayersVm }) {
  const { fixtureDates, selectedFixtureId, selectedTeamId, setSelectedFixtureId, setSelectedTeamId, teams } = vm
  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="font-heading text-sm uppercase tracking-[.2em] text-[#70b719]">
            Plantillas por jornada
          </p>
          <h2 className="mt-1 font-heading text-3xl font-black uppercase">
            Jugadores
          </h2>
          <p className="mt-1 text-slate-500">
            Registra una nómina diferente para cada equipo y fecha.
          </p>
        </div>
        <UserPlus className="text-[#70b719]" size={28} />
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <StyledSelect label="Fecha del fixture" value={selectedFixtureId} onChange={setSelectedFixtureId} options={fixtureDates.map((fixtureDate) => ({ value: fixtureDate.id, label: `Fecha ${fixtureDate.date}${fixtureDate.calendarDate ? ` · ${fixtureDate.calendarDate}` : ""}` }))} />
        <StyledSelect label="Equipo" value={selectedTeamId} onChange={setSelectedTeamId} options={teams.map((team) => ({ value: team.id || '', label: `${team.name} · ${team.division}` }))} />
      </div>
    </>
  )
}
