'use client'

import Link from 'next/link'
import { MapPin, Users } from 'lucide-react'
import type { Discipline, Modality, Team } from './teams-page-parts'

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


