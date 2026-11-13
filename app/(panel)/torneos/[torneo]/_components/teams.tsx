'use client'

import { MapPin, Users } from 'lucide-react'
import { Empty } from './empty'
import { TeamLogo } from './team-logo'
import { Team, TournamentDivision } from './types'
import { useTeams } from './use-teams';

export function Teams({
  tournamentId,
  teams,
  divisions,
  location,
  canManage,
  onTeamAdded,
  onTeamRemoved,
  onDivisionAdded,
  onDivisionRemoved,
}: {
  tournamentId?: string
  teams: Team[]
  divisions: TournamentDivision[]
  location?: string
  canManage: boolean
  onTeamAdded: (team: Team) => void
  onTeamRemoved: (teamId: string) => void
  onDivisionAdded: (division: TournamentDivision) => void
  onDivisionRemoved: (divisionId: string) => void
}) {
  const {
    newDivision,
    setNewDivision,
    newTeam,
    setNewTeam,
    newTeamDivision,
    setNewTeamDivision,
    notice,
    setNotice,
    addDivision,
    addTeam,
    removeTeam,
    removeDivision,
  } = useTeams({ tournamentId, teams, divisions, location, canManage, onTeamAdded, onTeamRemoved, onDivisionAdded, onDivisionRemoved })
  return (
    <section className="mt-6 space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <p className="font-heading text-sm uppercase tracking-[.2em] text-[#70b719]">Estructura competitiva</p>
            <h2 className="font-heading text-3xl font-black uppercase">Divisiones</h2>
          </div>
          <span className="rounded-full bg-[#e9fbd0] px-3 py-1 text-sm font-bold text-[#4c8500]">{divisions.length} registradas</span>
        </div>
        <div className="mt-5 flex flex-wrap gap-3">
          {divisions.map((division) => (
            <div key={division.id} className="flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2">
              <span className="font-semibold">{division.name}</span>
              {canManage && (
                <button type="button" onClick={() => void removeDivision(division)} className="cursor-pointer text-sm font-bold text-red-500">
                  Eliminar
                </button>
              )}
            </div>
          ))}
          {!divisions.length && <Empty text="No hay divisiones registradas" />}
        </div>
        {canManage && (
          <form onSubmit={addDivision} className="mt-5 flex flex-col gap-2 sm:flex-row">
            <input
              required
              value={newDivision}
              onChange={(event) => setNewDivision(event.target.value)}
              placeholder="Nueva división"
              className="flex-1 rounded-lg border border-slate-300 px-4 py-3"
            />
            <button type="submit" className="cursor-pointer rounded-lg bg-[#B4FF45] px-5 py-3 font-bold text-[#081522]">
              Agregar división
            </button>
          </form>
        )}
      </div>
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="font-heading text-sm uppercase tracking-[.2em] text-[#70b719]">Participantes</p>
            <h2 className="font-heading text-3xl font-black uppercase">Equipos del torneo</h2>
          </div>
          <span className="rounded-full bg-[#081522] px-3 py-1 text-sm font-bold text-white">{teams.length} equipos</span>
        </div>
        {canManage && (
          <form onSubmit={addTeam} className="mt-5 grid gap-3 sm:grid-cols-[1fr_220px_auto]">
            <input required value={newTeam} onChange={(event) => setNewTeam(event.target.value)} placeholder="Nombre del equipo" className="rounded-lg border border-slate-300 px-4 py-3" />
            <select required value={newTeamDivision} onChange={(event) => setNewTeamDivision(event.target.value)} className="cursor-pointer rounded-lg border border-slate-300 px-4 py-3">
              <option value="">Seleccionar división</option>
              {divisions.map((division) => (
                <option key={division.id} value={division.id}>
                  {division.name}
                </option>
              ))}
            </select>
            <button type="submit" className="cursor-pointer rounded-lg bg-[#B4FF45] px-5 py-3 font-bold text-[#081522]">
              Agregar equipo
            </button>
          </form>
        )}
        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {teams.map((team) => (
            <article key={`${team.divisionId}-${team.id}`} className="rounded-xl border border-slate-200 p-5">
              <div className="flex items-center gap-5">
                <TeamLogo name={team.name} logo={team.logo} />
                <div>
                  <h3 className="text-2xl font-bold">{team.name}</h3>
                  <p className="text-sm text-[#70b719]">{team.division}</p>
                </div>
              </div>
              <div className="mt-5 border-t border-slate-100 pt-4 text-sm text-slate-500">
                <p>
                  <MapPin className="mr-2 inline" size={16} />
                  {location || 'Sin ubicación registrada'}
                </p>
                <p className="mt-2">
                  <Users className="mr-2 inline" size={17} />0 miembros
                </p>
              </div>
              {canManage && team.id && (
                <button
                  type="button"
                  onClick={() => void removeTeam(team)}
                  className="mt-5 w-full cursor-pointer rounded-lg border border-red-300 px-4 py-2 font-semibold text-red-600 hover:bg-red-50"
                >
                  Retirar del torneo
                </button>
              )}
            </article>
          ))}
          {!teams.length && <Empty text="0 equipos registrados" />}
        </div>
      </div>
      {notice && (
        <div role="status" className="rounded-xl bg-[#081522] px-5 py-4 text-sm font-semibold text-white">
          {notice}
        </div>
      )}
    </section>
  )
}
