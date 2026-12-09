'use client'

import { Cog } from 'lucide-react'
import { leagueFormats } from '../../../../../../lib/league'
import { footballBracketPath } from '../../../../../../lib/football-knockout'
import { EditTournamentForm } from './edit-tournament-form'
import { InfoCard, InfoTile } from './info-cards'
import { TournamentImagesPanel } from './tournament-images-panel'
import { statusNames } from '../_lib/fixture-helpers/schedule-builders'
import { formatDateRange } from '../_lib/tournament-utils'
import { Discipline, Division, EditValues, Modality, PointRules, Tournament } from '../_lib/types'

export function GeneralInfoSection({
  tournament,
  divisions,
  disciplines,
  modalities,
  competition,
  playersOnField,
  pointRules,
  canManage,
  editMode,
  onRequestSave,
  onDirtyChange,
  onCancel,
  onEdit,
}: {
  tournament: Tournament
  divisions: Division[]
  disciplines: Discipline[]
  modalities: Modality[]
  competition: {
    courts: number
    intervalMinutes: number
    format: string
    legs: number
    playoffTeams: number
    maxTeams: number | null
    maxRoster: number | null
    // Solo en fútbol por llave: la llave reemplaza a vueltas y playoffs.
    knockoutTiebreak?: string | null
  }
  playersOnField: number | null
  pointRules: PointRules | null
  canManage: boolean
  editMode: boolean
  onRequestSave: (values: EditValues, divisionNames: string[], rules: PointRules) => void
  onDirtyChange: (dirty: boolean) => void
  onCancel: () => void
  onEdit: () => void
}) {
  const legsLabel = competition.legs === 2 ? 'Ida y vuelta' : `${competition.legs} vuelta${competition.legs === 1 ? '' : 's'}`
  const formatLabel = (leagueFormats as Record<string, string>)[competition.format] ?? 'Sin formato'
  return (
    <section className="ax-v2 rounded-[20px] border border-[var(--ax-line)] bg-[var(--ax-surface)] p-5 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--ax-line)] pb-5">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[.12em] text-[var(--ax-accent-text)]">Configuración</p>
          <h2 className="mt-2 font-display text-3xl uppercase leading-none tracking-[.02em] text-[var(--ax-text)]">Información general</h2>
          <p className="mt-2 text-[13px] text-[var(--ax-muted)]">Datos oficiales del torneo, sus divisiones y su organización responsable.</p>
        </div>
        {canManage && !editMode && (
          <button
            type="button"
            onClick={onEdit}
            className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-[10px] bg-[var(--ax-accent)] px-4 text-[13px] font-bold text-[var(--ax-on-accent)] transition hover:opacity-90"
          >
            <Cog size={16} />
            Editar torneo
          </button>
        )}
      </div>
      {canManage && editMode && <TournamentImagesPanel tournamentId={tournament.id} logoUrl={tournament.logo_url} coverUrl={tournament.cover_url} />}
      {editMode && canManage ? (
        <EditTournamentForm
          tournament={tournament}
          divisions={divisions}
          disciplines={disciplines}
          modalities={modalities}
          pointRules={pointRules}
          onRequestSave={onRequestSave}
          onDirtyChange={onDirtyChange}
          onCancel={onCancel}
        />
      ) : (
        <>
          <InfoCard title="Datos del torneo">
            <InfoTile label="Nombre del torneo" value={tournament.name} />
            <InfoTile label="Código AthlonX" value={tournament.athlonx_code || 'Pendiente'} />
            <InfoTile label="Estado" value={statusNames[tournament.status] || tournament.status} />
            <InfoTile label="Temporada" value={tournament.season || 'Pendiente'} />
            <InfoTile label="Organización" value={tournament.organization?.name || 'Torneo independiente'} />
            <InfoTile label="Disciplina" value={tournament.discipline?.name || 'No especificada'} />
            <InfoTile label="Modalidad" value={tournament.modality?.name || 'No especificada'} />
            <InfoTile label="Ubicación" value={[tournament.country, tournament.location].filter(Boolean).join(' · ') || 'Pendiente'} />
            <InfoTile label="Fechas" value={formatDateRange(tournament.start_date, tournament.end_date)} />
            <InfoTile label="Equipo organizador" value={tournament.organizer_team?.name || 'Sin equipo organizador'} />
          </InfoCard>
          <InfoCard title="Canchas y competencia" description="Se configuran en el generador de fixtures.">
            <InfoTile label="Canchas" value={`${competition.courts} ${competition.courts === 1 ? 'cancha' : 'canchas'}`} />
            <InfoTile label="Intervalo entre partidos" value={`${competition.intervalMinutes} min`} />
            {competition.knockoutTiebreak ? (
              <>
                <InfoTile label="Formato" value="Eliminación directa" />
                <InfoTile label="Llave" value={footballBracketPath(competition.maxTeams || 0) || 'Pendiente'} />
                <InfoTile label="Si hay empate" value={competition.knockoutTiebreak} />
              </>
            ) : (
              <>
                <InfoTile label="Formato" value={formatLabel} />
                <InfoTile label="Vueltas" value={legsLabel} />
                <InfoTile label="Clasificados a playoffs" value={competition.playoffTeams ? `${competition.playoffTeams} equipos` : 'Sin playoffs'} />
              </>
            )}
          </InfoCard>
          <InfoCard title="Cupos" description="Máximos definidos antes de abrir inscripciones.">
            <InfoTile label="Equipos máximos" value={competition.maxTeams ? `${competition.maxTeams} equipos` : 'Sin límite'} />
            <InfoTile label="Jugadores por plantilla" value={competition.maxRoster ? `Hasta ${competition.maxRoster} jugadores` : 'Sin límite'} />
            <InfoTile label="En cancha" value={playersOnField ? `${playersOnField} jugadores` : 'Pendiente'} />
          </InfoCard>
          <div className="mt-6 border-t border-[var(--ax-line)] pt-6">
            <p className="text-[11px] font-bold uppercase tracking-[.12em] text-[var(--ax-accent-text)]">Categorías del torneo</p>
            <h3 className="mt-1.5 font-display text-2xl uppercase leading-none text-[var(--ax-text)]">Divisiones participantes</h3>
            <p className="mt-2 text-[13px] text-[var(--ax-muted)]">Los equipos solo podrán inscribirse en una división compatible con su catálogo.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {divisions.map((division) => (
                <span key={division.id} className="rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface-raised)] px-3 py-2 text-[13px] font-semibold text-[var(--ax-text-secondary)]">
                  {division.name}
                </span>
              ))}
              {!divisions.length && <p className="text-[13px] text-[var(--ax-muted)]">Todavía no hay divisiones configuradas.</p>}
            </div>
          </div>
        </>
      )}
    </section>
  )
}

// Muestra y actualiza la configuración competitiva del torneo.
