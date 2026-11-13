'use client'

import Link from 'next/link'
import { MapPin, Search, SlidersHorizontal, Users, X } from 'lucide-react'
import { StyledSelect } from '../../../../Components/styled-select'

export type Organization = { id: string; name: string }
export type Discipline = { id: string; name: string; code: string }
export type Modality = { id: string; name: string; code: string; discipline_id: string }
export type Team = {
  id: string
  name: string
  country: string | null
  city: string | null
  logo_url: string | null
  organization_id: string | null
  discipline_id: string | null
  modality_id: string | null
  athlonx_code: string | null
  handle: string | null
}
export type Player = { id: string; full_name: string; shirt_number: number | null; position: string | null; division: string | null }

type FilterProps = {
  organizations: Organization[]
  organizationId: string
  setOrganizationId: (value: string) => void
  query: string
  setQuery: (value: string) => void
  disciplines: Discipline[]
  disciplineId: string
  setDisciplineId: (value: string) => void
  visibleModalities: Modality[]
  modalityId: string
  setModalityId: (value: string) => void
  resultCount: number
}

// Barra de filtros: organización, búsqueda, disciplina y modalidad.
export function TeamsFilterBar(props: FilterProps) {
  const { organizations, organizationId, setOrganizationId, query, setQuery, disciplines, disciplineId, setDisciplineId, visibleModalities, modalityId, setModalityId, resultCount } = props
  return (
    <section className="rounded-[10px] border border-[#29485d] bg-[#0b1d2c] p-5 sm:p-6">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-end">
        <StyledSelect
          label="Organización"
          value={organizationId}
          onChange={setOrganizationId}
          options={[{ value: '', label: 'Seleccionar organización' }, ...organizations.map((organization) => ({ value: organization.id, label: organization.name }))]}
          className="min-w-56"
        />
        <div className="relative min-w-64 flex-1">
          <label htmlFor="team-search" className="font-bold">
            Buscar equipo
          </label>
          <Search className="pointer-events-none absolute left-3 top-[42px] text-[#b4ff45]" size={18} />
          <input
            id="team-search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Nombre, código AthlonX o @usuario"
            className="mt-2 h-12 w-full rounded-[5px] border border-[#31556b] bg-[#07131e] pl-10 pr-10 text-white outline-none placeholder:text-slate-500 focus:border-[#b4ff45]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Limpiar búsqueda"
              className="absolute right-3 top-[42px] translate-y-1/2 cursor-pointer text-slate-500 hover:text-white"
            >
              <X size={16} />
            </button>
          )}
        </div>
        <StyledSelect
          label="Disciplina"
          value={disciplineId}
          onChange={(value) => {
            setDisciplineId(value)
            setModalityId('')
          }}
          options={[{ value: '', label: 'Todas las disciplinas' }, ...disciplines.map((discipline) => ({ value: discipline.id, label: discipline.name }))]}
          className="min-w-48"
        />
        <StyledSelect
          label="Modalidad"
          value={modalityId}
          onChange={setModalityId}
          options={[{ value: '', label: 'Todas las modalidades' }, ...visibleModalities.map((modality) => ({ value: modality.id, label: modality.name }))]}
          className="min-w-48"
        />
        <button
          type="button"
          onClick={() => {
            setQuery('')
            setDisciplineId('')
            setModalityId('')
          }}
          className="inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-[5px] border border-[#31556b] px-4 font-bold text-slate-300 hover:border-[#b4ff45] hover:text-white"
        >
          <SlidersHorizontal size={16} />
          Limpiar
        </button>
      </div>
      <p className="mt-4 text-sm text-slate-500">{resultCount} equipos encontrados dentro de la organización seleccionada.</p>
    </section>
  )
}

type DirectoryProps = {
  teams: Team[]
  filteredTeams: Team[]
  disciplines: Discipline[]
  modalities: Modality[]
  selectedTeamId: string
  setSelectedTeamId: (value: string) => void
}

// Directorio de equipos afiliados: cada tarjeta selecciona el equipo para ver su plantilla.
export function TeamsDirectory({ teams, filteredTeams, disciplines, modalities, selectedTeamId, setSelectedTeamId }: DirectoryProps) {
  return (
    <section className="rounded-[10px] border border-[#29485d] bg-[#0b1d2c] p-6">
      <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-5">
        <div>
          <p className="font-heading text-sm uppercase tracking-[.2em] text-[#b4ff45]">Directorio interno</p>
          <h2 className="mt-2 font-heading text-2xl font-black uppercase">Equipos afiliados</h2>
        </div>
        <Users className="text-[#b4ff45]" />
      </div>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {filteredTeams.map((team) => {
          const discipline = disciplines.find((item) => item.id === team.discipline_id)
          const modality = modalities.find((item) => item.id === team.modality_id)
          return (
            <article
              key={team.id}
              className={`rounded-[5px] border p-4 transition ${selectedTeamId === team.id ? 'border-[#b4ff45]/70 bg-[#122a2d]' : 'border-[#29485d] bg-[#07131e]'}`}
            >
              <button type="button" onClick={() => setSelectedTeamId(team.id)} className="w-full cursor-pointer text-left">
                <div className="flex items-start gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-[5px] bg-[#b4ff45] font-heading text-lg text-[#07131e]">
                    {team.logo_url ? (
                      <img src={team.logo_url} alt={`Logo de ${team.name}`} className="h-full w-full object-cover" />
                    ) : (
                      team.name.slice(0, 1).toUpperCase()
                    )}
                  </div>
                  <div className="min-w-0">
                    <h3 className="truncate text-lg font-bold text-slate-100">{team.name}</h3>
                    <p className="mt-1 text-sm text-[#b4ff45]">
                      {discipline?.name || 'Disciplina pendiente'}
                      {modality ? ` · ${modality.name}` : ''}
                    </p>
                  </div>
                </div>
                <p className="mt-4 text-sm text-slate-400">
                  <MapPin className="mr-1 inline" size={15} />
                  {team.city || 'Ciudad no publicada'}
                </p>
                <p className="mt-2 font-mono text-xs text-slate-500">{team.athlonx_code || 'Código pendiente'}</p>
              </button>
              <Link href={`/equipos/${team.id}`} className="mt-4 inline-flex cursor-pointer text-sm font-bold text-[#b4ff45] hover:text-white">
                Ver perfil del equipo
              </Link>
            </article>
          )
        })}
        {!filteredTeams.length && (
          <div className="rounded-[5px] border border-dashed border-[#31556b] p-6 text-sm text-slate-400 sm:col-span-2">
            {teams.length ? 'No hay equipos afiliados con estos filtros.' : 'Todavía no hay equipos afiliados a esta organización.'}
          </div>
        )}
      </div>
    </section>
  )
}

// Plantilla del equipo seleccionado: atletas con su posición, división y dorsal.
export function TeamsRosterPanel({ selectedTeam, players }: { selectedTeam: Team | undefined; players: Player[] }) {
  return (
    <section className="rounded-[10px] border border-[#29485d] bg-[#0b1d2c] p-6">
      <div className="border-b border-white/10 pb-5">
        <p className="font-heading text-sm uppercase tracking-[.2em] text-[#b4ff45]">Plantilla</p>
        <h2 className="mt-2 font-heading text-2xl font-black uppercase">{selectedTeam?.name || 'Selecciona un equipo'}</h2>
        <p className="mt-2 text-sm text-slate-400">Consulta los atletas registrados en la plantilla.</p>
      </div>
      {selectedTeam ? (
        <div className="mt-5 space-y-3">
          {players.map((player) => (
            <article key={player.id} className="rounded-[5px] border border-[#29485d] bg-[#07131e] p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="font-semibold text-slate-100">{player.full_name}</p>
                  <p className="mt-1 text-sm text-slate-400">
                    {player.position || 'Posición pendiente'}
                    {player.division ? ` · ${player.division}` : ''}
                  </p>
                </div>
                <span className="rounded-[5px] border border-[#31556b] px-2 py-1 font-mono text-sm text-[#b4ff45]">#{player.shirt_number ?? '--'}</span>
              </div>
            </article>
          ))}
          {!players.length && <p className="text-sm text-slate-500">No hay atletas registrados en esta plantilla.</p>}
        </div>
      ) : (
        <p className="mt-5 text-sm text-slate-500">Selecciona un equipo para ver su plantilla.</p>
      )}
    </section>
  )
}
