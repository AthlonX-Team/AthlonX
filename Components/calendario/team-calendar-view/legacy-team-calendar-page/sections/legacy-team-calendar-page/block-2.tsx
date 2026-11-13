import { Plus, Users, X } from 'lucide-react'
import { StyledSelect } from '../../../../../styled-select'
import { EventComposer } from '../../../event-composer'
import { EventType } from '../../../types'
import { eventOptions } from '../../../utils'
import type { LegacyteamcalendarpageVm } from '../../_hooks/legacy-team-calendar-page-vm'

export function LegacyteamcalendarpageBlock2({ vm }: { vm: LegacyteamcalendarpageVm }) {
  const {
    teams,
    organizations,
    disciplines,
    teamDivisions,
    sourceFilter,
    disciplineFilter,
    setDisciplineFilter,
    eventTypeFilter,
    setEventTypeFilter,
    calendarScope,
    showComposer,
    setShowComposer,
    saving,
    error,
    setError,
    success,
    setSuccess,
    canManageSelectedSource,
    handleSourceChange,
    createEvent,
  } = vm
  return (
    <>
      <header className="flex flex-col justify-between gap-6 border-b border-[#1f4057] pb-8 xl:flex-row xl:items-end">
        <div>
          <p className="text-sm font-bold uppercase tracking-[.24em] text-[#b4ff45]">Actividad deportiva</p>
          <h1 className="mt-3 font-display text-5xl uppercase leading-none sm:text-6xl">Calendario</h1>
          <p className="mt-4 max-w-3xl text-base leading-7 text-slate-400">
            {calendarScope.type === 'global'
              ? 'Consulta todos tus entrenamientos, partidos, torneos y compromisos desde una sola agenda.'
              : `Consulta y organiza las actividades de ${calendarScope.name}. Cada actividad se comparte automáticamente con sus miembros.`}
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          {(teams.length > 0 || organizations.length > 0) && (
            <div className="flex min-w-64 items-center gap-3">
              <Users size={18} className="text-[#b4ff45]" />
              <StyledSelect
                label="Origen del calendario"
                value={sourceFilter}
                onChange={handleSourceChange}
                options={[
                  { value: 'all', label: 'Todas mis entidades' },
                  ...teams.map((team) => ({ value: `team:${team.id}`, label: team.name })),
                  ...organizations.map((organization) => ({ value: `organization:${organization.id}`, label: organization.name })),
                ]}
              />
            </div>
          )}
          {canManageSelectedSource && (
            <button
              type="button"
              onClick={() => {
                setShowComposer((current) => !current)
                setError('')
                setSuccess('')
              }}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#b4ff45] px-5 py-3 font-bold text-[#07131e] transition hover:bg-[#d0ff8c]"
            >
              {showComposer ? <X size={18} /> : <Plus size={18} />}
              {showComposer ? 'Cerrar formulario' : 'Crear evento'}
            </button>
          )}
        </div>
      </header>
      <div className="mt-6 flex flex-wrap gap-3 rounded-2xl border border-[#29485d] bg-[#0b1d2c] p-4">
        <StyledSelect
          label="Disciplina"
          value={disciplineFilter}
          onChange={setDisciplineFilter}
          options={[{ value: 'all', label: 'Todas las disciplinas' }, ...disciplines.map((discipline) => ({ value: discipline.id, label: discipline.name }))]}
          className="min-w-[190px] flex-1"
        />
        <StyledSelect
          label="Tipo de actividad"
          value={eventTypeFilter}
          onChange={(value) => setEventTypeFilter(value as EventType | 'all')}
          options={[{ value: 'all', label: 'Todas las actividades' }, ...eventOptions.map((option) => ({ value: option.value, label: option.label }))]}
          className="min-w-[190px] flex-1"
        />
      </div>
      {error && (
        <p role="alert" className="mt-6 rounded-xl border border-[#ff7d88]/40 bg-[#ff7d88]/10 p-4 text-sm text-[#ffb0b7]">
          {error}
        </p>
      )}
      {success && (
        <p role="status" className="mt-6 rounded-xl border border-[#b4ff45]/30 bg-[#b4ff45]/10 p-4 text-sm text-[#dfffba]">
          {success}
        </p>
      )}
      {showComposer && canManageSelectedSource && (
        <EventComposer
          sourceName={calendarScope.name}
          disciplines={disciplines}
          divisions={calendarScope.type === 'team' ? teamDivisions.filter((division) => division.team_id === calendarScope.id) : []}
          saving={saving}
          onSubmit={createEvent}
          onCancel={() => setShowComposer(false)}
        />
      )}
    </>
  )
}
