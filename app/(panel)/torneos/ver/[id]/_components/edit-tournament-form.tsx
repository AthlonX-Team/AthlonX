'use client'

import { Check, X } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { LocationFields } from '../../../../../../Components/location-fields'
import { StyledSelect } from '../../../../../../Components/styled-select'
import { DateField } from '../../../../../../Components/mi-perfil/ui'
import { axBtnGhost, axBtnPrimary, axField } from './ax-classes';
import { defaultDivisionOptions, statusNames, statusOptions } from '../_lib/fixture-helpers/schedule-builders';
import { formatDateRange, normalizeDivisionName } from '../_lib/tournament-utils';
import { Discipline, Division, EditValues, Modality, PointRules, Tournament } from '../_lib/types';

export function EditTournamentForm({ tournament, divisions, disciplines, modalities, pointRules, onRequestSave, onDirtyChange, onCancel }: { tournament: Tournament; divisions: Division[]; disciplines: Discipline[]; modalities: Modality[]; pointRules: PointRules | null; onRequestSave: (values: EditValues, divisionNames: string[], rules: PointRules) => void; onDirtyChange: (dirty: boolean) => void; onCancel: () => void }) {
  const [values, setValues] = useState<EditValues>({ name: tournament.name, season: tournament.season || '', status: tournament.status, start_date: tournament.start_date || '', end_date: tournament.end_date || '', country: tournament.country || 'Panamá', location: tournament.location || '', discipline_id: tournament.discipline?.id || '', modality_id: tournament.modality?.id || '' })
  const [divisionToAdd, setDivisionToAdd] = useState('')
  const [rules, setRules] = useState<PointRules>(pointRules ?? { win: 4, draw: 2, loss: 0 })
  const basePoints = pointRules ?? { win: 4, draw: 2, loss: 0 }
  const rulesChanged = rules.win !== basePoints.win || rules.draw !== basePoints.draw || rules.loss !== basePoints.loss
  const [selectedDivisionNames, setSelectedDivisionNames] = useState(() => divisions.map((division) => division.name))
  const divisionOptions = Array.from(new Set([...defaultDivisionOptions, ...divisions.map((division) => division.name)]))
  useEffect(() => {
    const original = { name: tournament.name, season: tournament.season || '', status: tournament.status, start_date: tournament.start_date || '', end_date: tournament.end_date || '', country: tournament.country || 'Panamá', location: tournament.location || '', discipline_id: tournament.discipline?.id || '', modality_id: tournament.modality?.id || '' }
    const fieldsChanged = Object.keys(original).some((key) => original[key as keyof EditValues] !== values[key as keyof EditValues])
    const originalDivisions = divisions.map((division) => division.name)
    const divisionsChanged = originalDivisions.length !== selectedDivisionNames.length || originalDivisions.some((name, index) => normalizeDivisionName(name) !== normalizeDivisionName(selectedDivisionNames[index] || ''))
    onDirtyChange(fieldsChanged || divisionsChanged || rulesChanged)
  }, [values, selectedDivisionNames, rulesChanged, tournament, divisions, onDirtyChange])
  function addDivision() { const cleanName = divisionToAdd.trim(); if (!cleanName || selectedDivisionNames.some((name) => normalizeDivisionName(name) === normalizeDivisionName(cleanName))) return; setSelectedDivisionNames([...selectedDivisionNames, cleanName]); setDivisionToAdd('') }
  const automaticStatus = tournament.status === 'in_progress' || tournament.status === 'finished'
  const manualStatusOptions = statusOptions.filter((option) => option.value === 'draft' || option.value === 'published')
  const sectionLinks = [['tor-imagen', 'Imagen del torneo'], ['tor-datos', 'Datos generales'], ['tor-reglas', `Reglas de ${tournament.discipline?.name || 'la disciplina'}`], ['tor-divisiones', 'Divisiones']] as const
  return <div className="ax-v2 mt-6 grid gap-6 lg:grid-cols-[200px_minmax(0,1fr)]">
    <nav aria-label="Secciones de información" className="flex flex-wrap gap-2 lg:sticky lg:top-6 lg:flex-col lg:self-start">
      {sectionLinks.map(([id, label]) => <a key={id} href={`#${id}`} className="rounded-[10px] border border-[var(--ax-line)] px-3.5 py-2.5 text-[13px] font-semibold text-[var(--ax-text-secondary)] transition hover:border-[var(--ax-accent-line)] hover:text-[var(--ax-text)]">{label}</a>)}
    </nav>
    <form id="edit-tournament-form" onSubmit={(event: FormEvent<HTMLFormElement>) => { event.preventDefault(); onRequestSave(values, selectedDivisionNames, rules) }} className="min-w-0 space-y-5">
      <section id="tor-imagen" className="scroll-mt-6 rounded-[20px] border border-[var(--ax-line)] bg-[var(--ax-surface)] p-5 sm:p-6">
        <p className="text-[11px] font-bold uppercase tracking-[.12em] text-[var(--ax-accent-text)]">Identidad</p>
        <h3 className="mt-1.5 font-display text-2xl uppercase leading-none text-[var(--ax-text)]">Imagen del torneo</h3>
        <p className="mt-2 text-[13px] text-[var(--ax-muted)]">La foto identifica al torneo en búsquedas y tarjetas. El banner se muestra en la cabecera de la liga.</p>
        <div className="mt-5 flex h-36 items-end rounded-[14px] border border-[var(--ax-line)] bg-[var(--ax-surface-raised)] p-4">
          <span className="flex h-16 w-16 items-center justify-center rounded-[14px] bg-[var(--ax-accent)] font-display text-2xl text-[var(--ax-on-accent)]">{values.name.slice(0, 2).toUpperCase()}</span>
        </div>
        <p className="mt-3 text-[13px] text-[var(--ax-muted)]">La carga de imágenes todavía no está conectada. Se mantiene la imagen actual.</p>
      </section>

      <section id="tor-datos" className="scroll-mt-6 rounded-[20px] border border-[var(--ax-line)] bg-[var(--ax-surface)] p-5 sm:p-6">
        <p className="text-[11px] font-bold uppercase tracking-[.12em] text-[var(--ax-accent-text)]">Configuración</p>
        <h3 className="mt-1.5 font-display text-2xl uppercase leading-none text-[var(--ax-text)]">Datos generales</h3>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="block text-[13px] font-semibold text-[var(--ax-text)] sm:col-span-2">Nombre del torneo<input required value={values.name} onChange={(event) => setValues({ ...values, name: event.target.value })} className={`mt-2 w-full ${axField}`} /></label>
          <div><p className="text-[13px] font-semibold text-[var(--ax-text)]">Tipo</p><p className="mt-2 rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface-raised)] px-3 py-2.5 text-sm text-[var(--ax-muted)]">{tournament.is_quick ? 'Rápido · no oficial' : 'Oficial · por invitación'}</p></div>
          {automaticStatus
            ? <div><p className="text-[13px] font-semibold text-[var(--ax-text)]">Estado</p><p className="mt-2 rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface-raised)] px-3 py-2.5 text-sm text-[var(--ax-muted)]">{statusNames[tournament.status]} <span className="text-xs">(se actualiza solo)</span></p></div>
            : <StyledSelect label="Estado" value={values.status} onChange={(status) => setValues({ ...values, status })} options={manualStatusOptions} required />}
          <div className="sm:col-span-2"><p className="text-[13px] font-semibold text-[var(--ax-text)]">Disciplina</p><p className="mt-2 rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface-raised)] px-3 py-2.5 text-sm text-[var(--ax-muted)]">{[tournament.discipline?.name, tournament.modality?.name].filter(Boolean).join(' · ') || 'Sin disciplina'} <span className="text-xs">(no se puede cambiar)</span></p></div>
          <label className="block text-[13px] font-semibold text-[var(--ax-text)]">Temporada<input value={values.season} onChange={(event) => setValues({ ...values, season: event.target.value })} className={`mt-2 w-full ${axField}`} /></label>
          <div><p className="text-[13px] font-semibold text-[var(--ax-text)]">Fecha de cierre</p><p className="mt-2 rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface-raised)] px-3 py-2.5 text-sm text-[var(--ax-muted)]">{values.end_date ? formatDateRange(values.end_date, null) : 'Se registra sola al terminar'}</p></div>
          <DateField label="Fecha de inicio" value={values.start_date} onChange={(start_date) => setValues({ ...values, start_date })} min="2020-01-01" max={`${new Date().getFullYear() + 3}-12-31`} hint={values.end_date ? `Terminó el ${formatDateRange(values.end_date, null)}.` : 'La fecha final se registra sola cuando termina el torneo.'} />
          <LocationFields country={values.country} city={values.location} onCountryChange={(country) => setValues({ ...values, country })} onCityChange={(location) => setValues({ ...values, location })} className="sm:col-span-2" />
        </div>
      </section>

      <section id="tor-reglas" className="scroll-mt-6 rounded-[20px] border border-[var(--ax-line)] bg-[var(--ax-surface)] p-5 sm:p-6">
        <p className="text-[11px] font-bold uppercase tracking-[.12em] text-[var(--ax-accent-text)]">Puntaje</p>
        <h3 className="mt-1.5 font-display text-2xl uppercase leading-none text-[var(--ax-text)]">Reglas de {tournament.discipline?.name || 'la disciplina'}</h3>
        <p className="mt-2 text-[13px] text-[var(--ax-muted)]">Puntos por resultado para la tabla de posiciones de este torneo.</p>
        <div className="mt-5 grid gap-3 sm:grid-cols-3">{([['win', 'Victoria'], ['draw', 'Empate'], ['loss', 'Derrota']] as const).map(([key, label]) => <label key={key} className="block text-[13px] font-semibold text-[var(--ax-text)]">{label}<input type="number" min="0" step="1" required value={rules[key]} onChange={(event) => setRules({ ...rules, [key]: Number(event.target.value) })} className={`mt-2 w-full ${axField}`} /></label>)}</div>
        {rulesChanged && <div role="alert" className="mt-4 flex gap-2 rounded-[10px] border border-amber-300/40 bg-amber-300/10 p-3 text-[13px] text-amber-300"><span className="font-bold">Advertencia:</span><span>al guardar, la tabla de posiciones de todas las divisiones se recalculará con estos puntos.</span></div>}
      </section>

      <section id="tor-divisiones" className="scroll-mt-6 rounded-[20px] border border-[var(--ax-line)] bg-[var(--ax-surface)] p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[.12em] text-[var(--ax-accent-text)]">Categorías del torneo</p>
            <h3 className="mt-1.5 font-display text-2xl uppercase leading-none text-[var(--ax-text)]">Divisiones participantes</h3>
            <p className="mt-2 text-[13px] text-[var(--ax-muted)]">Selecciona las divisiones que podrán inscribirse en este torneo.</p>
          </div>
          <span className="rounded-[10px] border border-[var(--ax-line)] px-3 py-1.5 text-xs font-bold text-[var(--ax-text-secondary)]">{selectedDivisionNames.length} divisiones</span>
        </div>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <select value={divisionToAdd} onChange={(event) => setDivisionToAdd(event.target.value)} className={`min-w-0 flex-1 cursor-pointer ${axField}`}><option value="">Seleccionar división</option>{divisionOptions.filter((name) => !selectedDivisionNames.some((selected) => normalizeDivisionName(selected) === normalizeDivisionName(name))).map((name) => <option key={name} value={name}>{name}</option>)}</select>
          <button type="button" onClick={addDivision} disabled={!divisionToAdd} className={`${axBtnPrimary} disabled:cursor-not-allowed disabled:opacity-50`}>Agregar división</button>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">{selectedDivisionNames.map((name) => <span key={name} className="inline-flex items-center gap-2 rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface-raised)] px-3 py-2 text-[13px] font-semibold text-[var(--ax-text)]">{name}<button type="button" onClick={() => setSelectedDivisionNames(selectedDivisionNames.filter((current) => current !== name))} className="cursor-pointer text-[var(--ax-danger-text)]" aria-label={`Quitar división ${name}`}><X size={14} /></button></span>)}{!selectedDivisionNames.length && <p className="text-[13px] text-[var(--ax-muted)]">No hay divisiones seleccionadas.</p>}</div>
      </section>

      <div className="sticky bottom-4 flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-[var(--ax-accent-line)] bg-[var(--ax-surface)] p-4 shadow-xl">
        <p className="min-w-0 flex-1 text-[13px] text-[var(--ax-muted)]">Se mostrarán los cambios y después se pedirá tu contraseña para confirmar.</p>
        <div className="flex gap-2">
          <button type="button" onClick={onCancel} className={axBtnGhost}>Descartar</button>
          <button type="submit" className={axBtnPrimary}><Check size={16} />Guardar cambios</button>
        </div>
      </div>
    </form>
  </div>
}
