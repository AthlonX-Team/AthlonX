'use client'

import { Dispatch, SetStateAction } from 'react'
import { LocationFields } from '../../../../../../Components/location-fields'
import { StyledSelect } from '../../../../../../Components/styled-select'
import { DateField } from '../../../../../../Components/mi-perfil/ui'
import { axField } from './ax-classes'
import { statusNames } from '../_lib/fixture-helpers/schedule-builders'
import { formatDateRange } from '../_lib/tournament-utils'
import { EditValues, Tournament } from '../_lib/types'

// Datos generales del torneo: nombre, estado, disciplina, temporada, fechas y ubicación.
export function EditTournamentGeneral({
  tournament,
  values,
  setValues,
  automaticStatus,
  manualStatusOptions,
}: {
  tournament: Tournament
  values: EditValues
  setValues: Dispatch<SetStateAction<EditValues>>
  automaticStatus: boolean
  manualStatusOptions: { value: string; label: string }[]
}) {
  return (
    <section id="tor-datos" className="scroll-mt-6 rounded-[20px] border border-[var(--ax-line)] bg-[var(--ax-surface)] p-5 sm:p-6">
      <p className="text-[11px] font-bold uppercase tracking-[.12em] text-[var(--ax-accent-text)]">Configuración</p>
      <h3 className="mt-1.5 font-display text-2xl uppercase leading-none text-[var(--ax-text)]">Datos generales</h3>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="block text-[13px] font-semibold text-[var(--ax-text)] sm:col-span-2">
          Nombre del torneo
          <input required value={values.name} onChange={(event) => setValues({ ...values, name: event.target.value })} className={`mt-2 w-full ${axField}`} />
        </label>
        <div>
          <p className="text-[13px] font-semibold text-[var(--ax-text)]">Tipo</p>
          <p className="mt-2 rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface-raised)] px-3 py-2.5 text-sm text-[var(--ax-muted)]">
            {tournament.is_quick ? 'Rápido · no oficial' : 'Oficial · por invitación'}
          </p>
        </div>
        {automaticStatus ? (
          <div>
            <p className="text-[13px] font-semibold text-[var(--ax-text)]">Estado</p>
            <p className="mt-2 rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface-raised)] px-3 py-2.5 text-sm text-[var(--ax-muted)]">
              {statusNames[tournament.status]} <span className="text-xs">(se actualiza solo)</span>
            </p>
          </div>
        ) : (
          <StyledSelect label="Estado" value={values.status} onChange={(status) => setValues({ ...values, status })} options={manualStatusOptions} required />
        )}
        <div className="sm:col-span-2">
          <p className="text-[13px] font-semibold text-[var(--ax-text)]">Disciplina</p>
          <p className="mt-2 rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface-raised)] px-3 py-2.5 text-sm text-[var(--ax-muted)]">
            {[tournament.discipline?.name, tournament.modality?.name].filter(Boolean).join(' · ') || 'Sin disciplina'} <span className="text-xs">(no se puede cambiar)</span>
          </p>
        </div>
        <label className="block text-[13px] font-semibold text-[var(--ax-text)]">
          Temporada
          <input value={values.season} onChange={(event) => setValues({ ...values, season: event.target.value })} className={`mt-2 w-full ${axField}`} />
        </label>
        <div>
          <p className="text-[13px] font-semibold text-[var(--ax-text)]">Fecha de cierre</p>
          <p className="mt-2 rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface-raised)] px-3 py-2.5 text-sm text-[var(--ax-muted)]">
            {values.end_date ? formatDateRange(values.end_date, null) : 'Se registra sola al terminar'}
          </p>
        </div>
        <DateField
          label="Fecha de inicio"
          value={values.start_date}
          onChange={(start_date) => setValues({ ...values, start_date })}
          min="2020-01-01"
          max={`${new Date().getFullYear() + 3}-12-31`}
          hint={values.end_date ? `Terminó el ${formatDateRange(values.end_date, null)}.` : 'La fecha final se registra sola cuando termina el torneo.'}
        />
        <LocationFields
          country={values.country}
          city={values.location}
          onCountryChange={(country) => setValues({ ...values, country })}
          onCityChange={(location) => setValues({ ...values, location })}
          className="sm:col-span-2"
        />
      </div>
    </section>
  )
}
