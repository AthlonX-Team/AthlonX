'use client'

import { Check } from 'lucide-react'
import { cx } from '../../../../../../Components/mi-equipo/ui'
import { FormEvent, useEffect, useState } from 'react'
import { axBtnGhost, axBtnPrimary } from './ax-classes'
import { defaultDivisionOptions, statusOptions } from '../_lib/fixture-helpers/schedule-builders'
import { normalizeDivisionName } from '../_lib/tournament-utils'
import { Discipline, Division, EditValues, Modality, PointRules, Tournament } from '../_lib/types'
import { EditTournamentDivisions } from './edit-tournament-divisions'
import { EditTournamentGeneral } from './edit-tournament-general'
import { EditTournamentRules } from './edit-tournament-rules'

// Valores con los que se abre el formulario: los datos actuales del torneo.
function valuesOf(tournament: Tournament): EditValues {
  return {
    name: tournament.name,
    season: tournament.season || '',
    status: tournament.status,
    start_date: tournament.start_date || '',
    end_date: tournament.end_date || '',
    country: tournament.country || 'Panamá',
    location: tournament.location || '',
    discipline_id: tournament.discipline?.id || '',
    modality_id: tournament.modality?.id || '',
  }
}

export function EditTournamentForm({
  tournament,
  divisions,
  disciplines,
  modalities,
  pointRules,
  onRequestSave,
  onDirtyChange,
  onCancel,
}: {
  tournament: Tournament
  divisions: Division[]
  disciplines: Discipline[]
  modalities: Modality[]
  pointRules: PointRules | null
  onRequestSave: (values: EditValues, divisionNames: string[], rules: PointRules) => void
  onDirtyChange: (dirty: boolean) => void
  onCancel: () => void
}) {
  const [values, setValues] = useState<EditValues>(valuesOf(tournament))
  const [divisionToAdd, setDivisionToAdd] = useState('')
  const [rules, setRules] = useState<PointRules>(pointRules ?? { win: 4, draw: 2, loss: 0 })
  const basePoints = pointRules ?? { win: 4, draw: 2, loss: 0 }
  const rulesChanged = rules.win !== basePoints.win || rules.draw !== basePoints.draw || rules.loss !== basePoints.loss
  const [selectedDivisionNames, setSelectedDivisionNames] = useState(() => divisions.map((division) => division.name))
  const divisionOptions = Array.from(new Set([...defaultDivisionOptions, ...divisions.map((division) => division.name)]))

  useEffect(() => {
    const original = valuesOf(tournament)
    const fieldsChanged = Object.keys(original).some((key) => original[key as keyof EditValues] !== values[key as keyof EditValues])
    const originalDivisions = divisions.map((division) => division.name)
    const divisionsChanged =
      originalDivisions.length !== selectedDivisionNames.length ||
      originalDivisions.some((name, index) => normalizeDivisionName(name) !== normalizeDivisionName(selectedDivisionNames[index] || ''))
    onDirtyChange(fieldsChanged || divisionsChanged || rulesChanged)
  }, [values, selectedDivisionNames, rulesChanged, tournament, divisions, onDirtyChange])

  function addDivision() {
    const cleanName = divisionToAdd.trim()
    if (!cleanName || selectedDivisionNames.some((name) => normalizeDivisionName(name) === normalizeDivisionName(cleanName))) return
    setSelectedDivisionNames([...selectedDivisionNames, cleanName])
    setDivisionToAdd('')
  }

  const automaticStatus = tournament.status === 'in_progress' || tournament.status === 'finished'
  const manualStatusOptions = statusOptions.filter((option) => option.value === 'draft' || option.value === 'published')
  const sectionLinks = [
    ['tor-imagen', 'Imagen del torneo'],
    ['tor-datos', 'Datos generales'],
    ['tor-reglas', `Reglas de ${tournament.discipline?.name || 'la disciplina'}`],
    ['tor-divisiones', 'Divisiones'],
  ] as const

  return (
    <div className="ax-v2 mt-6 grid gap-6 lg:grid-cols-[200px_minmax(0,1fr)]">
      <nav aria-label="Secciones de información" className="flex flex-wrap gap-2 lg:sticky lg:top-6 lg:flex-col lg:self-start">
        {sectionLinks.map(([id, label]) => (
          <a
            key={id}
            href={`#${id}`}
            className={cx(
              'rounded-[10px] border border-[var(--ax-line)] px-3.5 py-2.5 text-[13px] font-semibold text-[var(--ax-text-secondary)]',
              'transition hover:border-[var(--ax-accent-line)] hover:text-[var(--ax-text)]'
            )}
          >
            {label}
          </a>
        ))}
      </nav>
      <form
        id="edit-tournament-form"
        onSubmit={(event: FormEvent<HTMLFormElement>) => {
          event.preventDefault()
          onRequestSave(values, selectedDivisionNames, rules)
        }}
        className="min-w-0 space-y-5"
      >
        <section id="tor-imagen" className="scroll-mt-6 rounded-[20px] border border-[var(--ax-line)] bg-[var(--ax-surface)] p-5 sm:p-6">
          <p className="text-[11px] font-bold uppercase tracking-[.12em] text-[var(--ax-accent-text)]">Identidad</p>
          <h3 className="mt-1.5 font-display text-2xl uppercase leading-none text-[var(--ax-text)]">Imagen del torneo</h3>
          <p className="mt-2 text-[13px] text-[var(--ax-muted)]">
            La foto identifica al torneo en búsquedas y tarjetas. El banner se muestra en la cabecera de la liga.
          </p>
          <div className="mt-5 flex h-36 items-end rounded-[14px] border border-[var(--ax-line)] bg-[var(--ax-surface-raised)] p-4">
            <span className="flex h-16 w-16 items-center justify-center rounded-[14px] bg-[var(--ax-accent)] font-display text-2xl text-[var(--ax-on-accent)]">
              {values.name.slice(0, 2).toUpperCase()}
            </span>
          </div>
          <p className="mt-3 text-[13px] text-[var(--ax-muted)]">La carga de imágenes todavía no está conectada. Se mantiene la imagen actual.</p>
        </section>

        <EditTournamentGeneral
          tournament={tournament}
          values={values}
          setValues={setValues}
          automaticStatus={automaticStatus}
          manualStatusOptions={manualStatusOptions}
        />

        <EditTournamentRules tournament={tournament} rules={rules} setRules={setRules} rulesChanged={rulesChanged} />

        <EditTournamentDivisions
          selectedDivisionNames={selectedDivisionNames}
          setSelectedDivisionNames={setSelectedDivisionNames}
          divisionToAdd={divisionToAdd}
          setDivisionToAdd={setDivisionToAdd}
          divisionOptions={divisionOptions}
          addDivision={addDivision}
        />

        <div className="sticky bottom-4 flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-[var(--ax-accent-line)] bg-[var(--ax-surface)] p-4 shadow-xl">
          <p className="min-w-0 flex-1 text-[13px] text-[var(--ax-muted)]">Se mostrarán los cambios y después se pedirá tu contraseña para confirmar.</p>
          <div className="flex gap-2">
            <button type="button" onClick={onCancel} className={axBtnGhost}>
              Descartar
            </button>
            <button type="submit" className={axBtnPrimary}>
              <Check size={16} />
              Guardar cambios
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}
