'use client'

import { AlignLeft, Calendar, ChevronDown, CircleDot, ClipboardList, Hash, Info, Pencil, Plus, SlidersHorizontal, SquareCheck, ToggleLeft, Trash2, Type, X } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { AccountContext } from '../../lib/account-contexts'
import { loadAccountPlan, planFlag } from '../../lib/account-plans'
import { supabase } from '../../lib/supabase'
import { Badge, Button, Card, CardHeader, EmptyState, Notice, Segment, inputClass, FieldLabel } from '../mi-equipo/ui'
import { SurveyResults } from './survey-results'

const questionTypes = [
  { value: 'escala', label: 'Escala 0–10', icon: SlidersHorizontal },
  { value: 'opcion_unica', label: 'Opción única', icon: CircleDot },
  { value: 'casillas', label: 'Casillas (varias)', icon: SquareCheck },
  { value: 'desplegable', label: 'Desplegable', icon: ChevronDown },
  { value: 'texto_corto', label: 'Texto corto', icon: Type },
  { value: 'parrafo', label: 'Párrafo', icon: AlignLeft },
  { value: 'si_no', label: 'Sí / No', icon: ToggleLeft },
  { value: 'numero', label: 'Número', icon: Hash },
  { value: 'fecha', label: 'Fecha', icon: Calendar },
]
const choiceTypes = ['opcion_unica', 'casillas', 'desplegable']

// Selector de tipo de pregunta. Reemplaza al <select> del navegador, que no se puede
// estilizar y rompía con el resto de la interfaz.
function TypePicker({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const current = questionTypes.find((t) => t.value === value) ?? questionTypes[0]
  const CurrentIcon = current.icon

  useEffect(() => {
    if (!open) return
    function onPointer(event: MouseEvent) {
      if (box.current && !box.current.contains(event.target as Node)) setOpen(false)
    }
    function onKey(event: KeyboardEvent) { if (event.key === 'Escape') setOpen(false) }
    document.addEventListener('mousedown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('mousedown', onPointer); document.removeEventListener('keydown', onKey) }
  }, [open])

  return (
    <div ref={box} className="relative">
      <button type="button" aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen((o) => !o)} className={`${inputClass} flex cursor-pointer items-center justify-between gap-2 text-left`}>
        <span className="flex min-w-0 items-center gap-2">
          <CurrentIcon size={16} aria-hidden="true" className="shrink-0 text-[var(--ax-muted)]" />
          <span className="truncate">{current.label}</span>
        </span>
        <ChevronDown size={16} aria-hidden="true" className={`shrink-0 text-[var(--ax-muted)] transition-transform duration-150 ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <ul role="listbox" aria-label="Tipo de pregunta" className="absolute left-0 right-0 top-full z-20 mt-1 max-h-72 overflow-auto rounded-[12px] border border-[var(--ax-line-strong)] bg-[var(--ax-surface-raised)] p-1 shadow-[0_12px_32px_rgba(0,0,0,.35)]">
          {questionTypes.map((t) => {
            const Icon = t.icon
            return (
              <li key={t.value}>
                <button
                  type="button"
                  role="option"
                  aria-selected={t.value === value}
                  onClick={() => { onChange(t.value); setOpen(false) }}
                  className={`flex w-full cursor-pointer items-center gap-2 rounded-[8px] px-3 py-2 text-left text-sm transition-colors ${t.value === value ? 'bg-[var(--ax-accent-soft)] font-semibold text-[var(--ax-text)]' : 'text-[var(--ax-text-secondary)] hover:bg-[var(--ax-hover)] hover:text-[var(--ax-text)]'}`}
                >
                  <Icon size={16} aria-hidden="true" className="shrink-0 text-[var(--ax-muted)]" />
                  {t.label}
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

type DraftQuestion = { type: string; label: string; required: boolean; options: string[]; min: string; max: string }
type SurveyRow = { id: string; title: string; kind: 'fija' | 'no_fija'; frequency: string | null; anonymous: boolean }
type LoadSummary = { team_average: number | null; athletes: Array<{ athlete_id: string; name: string; average: number | null; responses: number; last_value: number | null; last_at: string | null }> }

const emptyQuestion = (): DraftQuestion => ({ type: 'escala', label: '', required: false, options: [], min: '0', max: '10' })
const frequencyLabels: Record<string, string> = { semanal: 'Semanal', mensual: 'Mensual', por_sesion: 'Por actividad', dias_especificos: 'Días específicos', actividad_y_dias: 'Actividad y días' }
const frequencyChoices = Object.entries(frequencyLabels)
const activityOptions = [
  { value: 'training', label: 'Entrenamiento' },
  { value: 'match', label: 'Partido' },
  { value: 'meeting', label: 'Reunión' },
]
const weekdayOptions = [
  { value: 1, label: 'Lun' }, { value: 2, label: 'Mar' }, { value: 3, label: 'Mié' }, { value: 4, label: 'Jue' },
  { value: 5, label: 'Vie' }, { value: 6, label: 'Sáb' }, { value: 7, label: 'Dom' },
]
// Días 1 a 28 y, al final, el último día del mes (-1), para que todos los meses tengan fecha.
const monthDayOptions = [...Array.from({ length: 28 }, (_, i) => i + 1), -1]
// Qué pide cada frecuencia: días (semana o mes), fechas sueltas o actividades.
const usesDays = (f: string) => ['semanal', 'mensual', 'dias_especificos', 'actividad_y_dias'].includes(f)
const usesDates = (f: string) => ['dias_especificos', 'actividad_y_dias'].includes(f)
const usesActivities = (f: string) => ['por_sesion', 'actividad_y_dias'].includes(f)

// Tiempo que la encuesta queda abierta desde que se envía. Aplica a fijas y no fijas.
const durationOptions = [
  { value: 6, label: '6 horas' },
  { value: 12, label: '12 horas' },
  { value: 24, label: '1 día' },
  { value: 48, label: '2 días' },
  { value: 72, label: '3 días' },
  { value: 168, label: '1 semana' },
]

type Schedule = { weekdays: number[]; monthDays: number[]; activities: string[]; dates: string[]; sendTime: string; openHours: number }
const emptySchedule: Schedule = { weekdays: [], monthDays: [], activities: [], dates: [], sendTime: '08:00', openHours: 24 }

function toggle<T>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value]
}

function formatDay(iso: string) {
  return new Date(`${iso}T12:00:00`).toLocaleDateString('es-PA', { weekday: 'short', day: 'numeric', month: 'short' })
}

type SurveyForEdit = {
  id: string
  title: string
  description: string | null
  kind: 'fija' | 'no_fija'
  frequency: string | null
  anonymous: boolean
  schedule: { weekdays?: number[]; month_days?: number[]; activities?: string[]; dates?: string[]; send?: { time?: string }; at?: string; open_hours?: number } | null
  has_responses: boolean
  has_occurrences: boolean
  open_since: string | null
  questions: Array<{ id: string; type: string; label: string; help: string | null; required: boolean; options: string[]; min: number | null; max: number | null }>
}

// La hora programada se guarda en UTC; el campo de fecha y hora se llena en hora de Panamá (UTC-5 todo el año).
function toPanamaInput(iso: string) {
  const time = new Date(iso).getTime()
  if (Number.isNaN(time)) return ''
  return new Date(time - 5 * 60 * 60 * 1000).toISOString().slice(0, 16)
}

function toDraft(q: SurveyForEdit['questions'][number]): DraftQuestion {
  return {
    type: q.type,
    label: q.label,
    required: q.required,
    options: q.options ?? [],
    min: q.min === null || q.min === undefined ? '0' : String(q.min),
    max: q.max === null || q.max === undefined ? '10' : String(q.max),
  }
}

// Gestión de carga del entrenador (Pro). Crea encuestas fijas (automáticas) o no fijas (una vez) y revisa sus respuestas.
export function CoachLoad({ teams }: { teams: AccountContext[] }) {
  const [teamId, setTeamId] = useState(teams[0]?.teamId ?? '')
  const [pro, setPro] = useState<boolean | null>(null)
  const [surveys, setSurveys] = useState<SurveyRow[]>([])
  // Encuesta cuyas respuestas se están viendo. Se abre al hacer clic en ella.
  const [openSurvey, setOpenSurvey] = useState<string | null>(null)
  const [creating, setCreating] = useState(false)
  const [upgrade, setUpgrade] = useState(false)
  const [load, setLoad] = useState<LoadSummary | null>(null)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [form, setForm] = useState({ title: '', description: '', kind: 'fija' as 'fija' | 'no_fija', frequency: 'mensual', anonymous: false })
  const [questions, setQuestions] = useState<DraftQuestion[]>([emptyQuestion()])
  const [schedule, setSchedule] = useState<Schedule>(emptySchedule)
  const [program, setProgram] = useState({ later: false, at: '' })
  const [dateDraft, setDateDraft] = useState('')
  // Encuesta que se está editando. locked: ya tiene respuestas, así que las preguntas no se tocan.
  // openSince: apertura del periodo que sigue abierto, para no dejar elegir un tiempo ya vencido.
  const [editing, setEditing] = useState<{ id: string; locked: boolean; opened: boolean; openSince: string | null } | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null)

  useEffect(() => {
    void (async () => {
      if (!supabase) return
      const { data } = await supabase.auth.getUser()
      if (!data.user) return
      const plan = await loadAccountPlan('persona', data.user.id).catch(() => null)
      setPro(planFlag(plan, 'entrenador_pro'))
    })()
  }, [])

  async function loadSurveys(id: string) {
    if (!supabase || !id) return
    const { data, error: loadError } = await supabase.from('load_surveys').select('id, title, kind, frequency, anonymous').eq('team_id', id).order('created_at', { ascending: false })
    if (loadError) return setError(loadError.message)
    setSurveys((data ?? []) as SurveyRow[])
  }

  // Resumen de carga (solo encuestas fijas): promedio del equipo y de cada persona. Es parte de Pro.
  async function loadTeamSummary(id: string) {
    if (!supabase || !id || pro !== true) return setLoad(null)
    const { data, error: loadError } = await supabase.rpc('team_load_summary', { p_team: id })
    if (loadError) return setLoad(null)
    setLoad(data as LoadSummary)
  }

  useEffect(() => { setOpenSurvey(null); void loadSurveys(teamId); void loadTeamSummary(teamId) }, [teamId, pro])

  function toggleSurvey(id: string) {
    setOpenSurvey((current) => (current === id ? null : id))
  }

  function updateQuestion(index: number, patch: Partial<DraftQuestion>) {
    setQuestions((current) => current.map((q, i) => {
      if (i !== index) return q
      const next = { ...q, ...patch }
      // Al cambiar a un tipo con opciones se arranca con dos vacías, como en un formulario.
      if (patch.type && choiceTypes.includes(patch.type) && next.options.length === 0) next.options = ['', '']
      return next
    }))
  }

  function updateOption(qi: number, oi: number, value: string) {
    setQuestions((current) => current.map((q, i) => (i === qi ? { ...q, options: q.options.map((o, j) => (j === oi ? value : o)) } : q)))
  }

  function addOption(qi: number) {
    setQuestions((current) => current.map((q, i) => (i === qi ? { ...q, options: [...q.options, ''] } : q)))
  }

  function removeOption(qi: number, oi: number) {
    setQuestions((current) => current.map((q, i) => (i === qi ? { ...q, options: q.options.filter((_, j) => j !== oi) } : q)))
  }

  function addDate() {
    if (!dateDraft) return setError('Elige una fecha.')
    if (schedule.dates.includes(dateDraft)) return setDateDraft('')
    setSchedule({ ...schedule, dates: [...schedule.dates, dateDraft].sort() })
    setDateDraft('')
  }

  // Programación de la encuesta. Devuelve null (y muestra el aviso) si falta algo.
  function buildSchedule(): Record<string, unknown> | null {
    const limit = { open_hours: schedule.openHours }
    if (form.kind === 'no_fija') {
      if (!program.later) return limit
      if (!program.at) { setError('Elige la fecha y hora de envío.'); return null }
      // La hora se captura en Panamá, que está en UTC-5 todo el año.
      const at = new Date(`${program.at}:00-05:00`)
      if (Number.isNaN(at.getTime()) || at.getTime() <= Date.now()) { setError('La hora de envío tiene que ser en el futuro.'); return null }
      return { ...limit, at: at.toISOString() }
    }
    const f = form.frequency
    if (f === 'semanal' && schedule.weekdays.length === 0) { setError('Elige al menos un día de la semana.'); return null }
    if (f === 'mensual' && schedule.monthDays.length === 0) { setError('Elige al menos un día del mes.'); return null }
    if (usesActivities(f) && schedule.activities.length === 0) { setError('Elige al menos una actividad.'); return null }
    if (usesDates(f) && schedule.dates.length === 0) { setError('Agrega al menos una fecha.'); return null }
    return {
      weekdays: schedule.weekdays,
      month_days: schedule.monthDays,
      activities: schedule.activities,
      dates: schedule.dates,
      send: { time: schedule.sendTime || '08:00' },
      ...limit,
    }
  }

  // Horas que lleva abierta la encuesta que se edita. Un tiempo menor la dejaría vencida.
  const elapsedHours = editing?.openSince ? (Date.now() - new Date(editing.openSince).getTime()) / 3600000 : 0

  async function removeSurvey(id: string) {
    if (!supabase) return
    const { data, error: deleteError } = await supabase.from('load_surveys').delete().eq('id', id).select('id')
    if (deleteError) return setError(deleteError.message)
    if (!data || data.length === 0) return setError('No se pudo eliminar la encuesta.')
    setConfirmDelete(null)
    setOpenSurvey(null)
    setMessage('Encuesta eliminada.')
    if (editing?.id === id) closeBuilder()
    await loadSurveys(teamId)
  }

  function resetForm() {
    setForm({ title: '', description: '', kind: 'fija', frequency: 'mensual', anonymous: false })
    setQuestions([emptyQuestion()])
    setSchedule(emptySchedule)
    setProgram({ later: false, at: '' })
    setDateDraft('')
    setEditing(null)
  }

  function closeBuilder() {
    setCreating(false)
    resetForm()
  }

  // Abre el constructor con los datos de una encuesta ya creada.
  async function startEdit(id: string) {
    if (!supabase) return
    if (pro === false) return setUpgrade(true)
    const { data, error: editError } = await supabase.rpc('load_survey_for_edit', { p_survey: id })
    if (editError) return setError(editError.message)
    const s = data as SurveyForEdit
    const sched = s.schedule ?? {}
    setForm({
      title: s.title,
      description: s.description ?? '',
      kind: s.kind,
      frequency: s.frequency ?? 'mensual',
      anonymous: s.anonymous,
    })
    setSchedule({
      weekdays: sched.weekdays ?? [],
      monthDays: sched.month_days ?? [],
      activities: sched.activities ?? [],
      dates: sched.dates ?? [],
      sendTime: sched.send?.time ?? '08:00',
      // Las encuestas creadas antes de este campo cerraban a los 7 días.
      openHours: sched.open_hours ?? 168,
    })
    setProgram({ later: Boolean(sched.at), at: sched.at ? toPanamaInput(sched.at) : '' })
    setQuestions(s.questions.length ? s.questions.map(toDraft) : [emptyQuestion()])
    setEditing({ id, locked: s.has_responses, opened: s.has_occurrences, openSince: s.open_since })
    setOpenSurvey(null)
    setError('')
    setMessage('')
    setCreating(true)
  }

  async function save() {
    if (!supabase || !teamId) return
    if (!form.title.trim()) return setError('Ponle un título a la encuesta.')
    if (form.kind === 'fija' && !form.frequency) return setError('Elige la frecuencia de la encuesta fija.')
    const schedulePayload = buildSchedule()
    if (!schedulePayload) return
    // Con respuestas, las preguntas no se envían: cambiarlas borraría lo ya respondido.
    const keepQuestions = editing?.locked === true
    const cleaned = questions.filter((q) => q.label.trim())
    if (!keepQuestions && cleaned.length === 0) return setError('Agrega al menos una pregunta.')
    const sinOpciones = cleaned.find((q) => choiceTypes.includes(q.type) && q.options.filter((o) => o.trim()).length === 0)
    if (!keepQuestions && sinOpciones) return setError(`Agrega al menos una opción a la pregunta «${sinOpciones.label.trim()}».`)
    const payload = cleaned.map((q) => ({
      type: q.type,
      label: q.label.trim(),
      required: q.required,
      options: choiceTypes.includes(q.type) ? q.options.map((o) => o.trim()).filter(Boolean) : [],
      min: q.type === 'escala' || q.type === 'numero' ? Number(q.min) : null,
      max: q.type === 'escala' || q.type === 'numero' ? Number(q.max) : null,
    }))
    setError('')
    const { error: saveError } = editing
      ? await supabase.rpc('update_load_survey', {
        p_survey: editing.id,
        p_title: form.title,
        p_description: form.description || null,
        p_frequency: form.kind === 'fija' ? form.frequency : null,
        p_anonymous: form.anonymous,
        p_questions: keepQuestions ? null : payload,
        p_schedule: schedulePayload,
      })
      : await supabase.rpc('create_load_survey', {
        p_team: teamId,
        p_title: form.title,
        p_description: form.description || null,
        p_kind: form.kind,
        p_frequency: form.kind === 'fija' ? form.frequency : null,
        p_anonymous: form.anonymous,
        p_questions: payload,
        p_schedule: schedulePayload,
      })
    if (saveError) return setError(saveError.message)
    setMessage(editing ? 'Cambios guardados.' : form.kind === 'no_fija' ? (program.later ? 'Encuesta programada.' : 'Encuesta publicada.') : 'Encuesta creada.')
    closeBuilder()
    await loadSurveys(teamId)
  }

  if (teams.length === 0) return <Card><EmptyState icon={ClipboardList} title="Sin equipos como entrenador" description="Aquí aparece la carga de los equipos que diriges." /></Card>
  return (
    <div className="grid gap-4">
      {error && <Notice tone="danger" icon={Info}>{error}</Notice>}
      {message && <Notice tone="success" icon={Info}>{message}</Notice>}
      <div className="flex flex-wrap gap-2">
        {teams.map((t) => <Segment key={t.teamId} active={t.teamId === teamId} label={t.name} onClick={() => setTeamId(t.teamId as string)} />)}
      </div>

      <Card>
        <CardHeader id="encuestas" title="Encuestas del equipo" subtitle={surveys.length ? `${surveys.length} creadas` : undefined} actions={<Button variant="primary" onClick={() => (creating ? closeBuilder() : pro === false ? setUpgrade(true) : setCreating(true))}>{creating ? 'Cerrar' : 'Generar encuesta'}</Button>} />
        {upgrade && pro === false && (
          <div className="mt-4"><Notice tone="neutral" icon={Info}>Para generar encuestas necesitas el plan Entrenador Pro. <Link href="/planes#personas" className="font-semibold text-[var(--ax-accent-text)] underline-offset-4 hover:underline">Mejora tu plan</Link>.</Notice></div>
        )}
        {creating && (
          <div className="mt-4 grid gap-4">
            <label className="block"><FieldLabel>Título *</FieldLabel><input className={inputClass} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Ej. Esfuerzo de octubre" /></label>
            <label className="block"><FieldLabel>Descripción (opcional)</FieldLabel><textarea className={inputClass} rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
            {editing ? (
              <p className="text-sm text-[var(--ax-text-secondary)]">Tipo: <span className="font-semibold text-[var(--ax-text)]">{form.kind === 'fija' ? 'Fija' : 'No fija'}</span>. Se elige al crear y no cambia.</p>
            ) : (
              <div>
                <FieldLabel>Tipo (se elige al crear)</FieldLabel>
                <div className="mt-1.5 flex flex-wrap gap-2">
                  <Segment active={form.kind === 'fija'} label="Fija (se envía sola)" onClick={() => setForm({ ...form, kind: 'fija' })} />
                  <Segment active={form.kind === 'no_fija'} label="No fija (la creo cada vez)" onClick={() => setForm({ ...form, kind: 'no_fija' })} />
                </div>
              </div>
            )}
            {form.kind === 'fija' && (
              <div className="grid gap-4 rounded-[14px] border border-[var(--ax-line)] p-4">
                <div>
                  <FieldLabel>Frecuencia</FieldLabel>
                  <div className="mt-1.5 flex flex-wrap gap-2">
                    {frequencyChoices.map(([key, label]) => <Segment key={key} active={form.frequency === key} label={label} onClick={() => setForm({ ...form, frequency: key })} />)}
                  </div>
                </div>

                {form.frequency === 'semanal' && (
                  <div>
                    <FieldLabel>Días de la semana</FieldLabel>
                    <div className="mt-1.5 flex flex-wrap gap-2">
                      {weekdayOptions.map((d) => <Segment key={d.value} active={schedule.weekdays.includes(d.value)} label={d.label} onClick={() => setSchedule({ ...schedule, weekdays: toggle(schedule.weekdays, d.value) })} />)}
                    </div>
                  </div>
                )}

                {form.frequency === 'mensual' && (
                  <div>
                    <FieldLabel>Días del mes</FieldLabel>
                    <div className="mt-1.5 flex flex-wrap gap-2">
                      {monthDayOptions.map((d) => <Segment key={d} active={schedule.monthDays.includes(d)} label={d === -1 ? 'Último' : String(d)} onClick={() => setSchedule({ ...schedule, monthDays: toggle(schedule.monthDays, d) })} />)}
                    </div>
                  </div>
                )}

                {usesActivities(form.frequency) && (
                  <div>
                    <FieldLabel>Actividades</FieldLabel>
                    <div className="mt-1.5 flex flex-wrap gap-2">
                      {activityOptions.map((a) => <Segment key={a.value} active={schedule.activities.includes(a.value)} label={a.label} onClick={() => setSchedule({ ...schedule, activities: toggle(schedule.activities, a.value) })} />)}
                    </div>
                    <p className="mt-2 text-xs text-[var(--ax-muted)]">Se abre 1 hora después de terminar cada actividad elegida.</p>
                  </div>
                )}

                {usesDates(form.frequency) && (
                  <div>
                    <FieldLabel>Fechas específicas</FieldLabel>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2">
                      <input className={`${inputClass} w-auto`} type="date" value={dateDraft} onChange={(e) => setDateDraft(e.target.value)} />
                      <Button variant="secondary" onClick={addDate}><Plus size={14} /> Agregar fecha</Button>
                    </div>
                    {schedule.dates.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {schedule.dates.map((d) => (
                          <button key={d} type="button" aria-label={`Quitar ${formatDay(d)}`} onClick={() => setSchedule({ ...schedule, dates: schedule.dates.filter((x) => x !== d) })} className="inline-flex cursor-pointer items-center gap-2 rounded-[10px] border border-[var(--ax-line)] px-3 py-1.5 text-sm text-[var(--ax-text)] hover:border-[var(--ax-line-strong)]">
                            {formatDay(d)} <Trash2 size={12} aria-hidden="true" className="text-[var(--ax-muted)]" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {usesDays(form.frequency) && (
                  <div>
                    <FieldLabel>Hora de envío</FieldLabel>
                    <div className="mt-1.5">
                      <input className={`${inputClass} w-auto`} type="time" aria-label="Hora de envío" value={schedule.sendTime} onChange={(e) => setSchedule({ ...schedule, sendTime: e.target.value })} />
                    </div>
                    <p className="mt-2 text-xs text-[var(--ax-muted)]">Se envía el día elegido, a esta hora (hora de Panamá).</p>
                  </div>
                )}
              </div>
            )}
            {form.kind === 'no_fija' && editing?.opened && (
              <p className="text-sm text-[var(--ax-text-secondary)]">Esta encuesta ya se publicó, así que su envío no cambia.</p>
            )}
            {form.kind === 'no_fija' && !editing?.opened && (
              <div className="grid gap-3 rounded-[14px] border border-[var(--ax-line)] p-4">
                <FieldLabel>Envío</FieldLabel>
                <div className="flex flex-wrap gap-2">
                  <Segment active={!program.later} label="Publicar al momento" onClick={() => setProgram({ ...program, later: false })} />
                  <Segment active={program.later} label="Programar para después" onClick={() => setProgram({ ...program, later: true })} />
                </div>
                {program.later && (
                  <div>
                    <input className={`${inputClass} w-auto`} type="datetime-local" aria-label="Fecha y hora de envío" value={program.at} onChange={(e) => setProgram({ ...program, at: e.target.value })} />
                    <p className="mt-2 text-xs text-[var(--ax-muted)]">Hora de Panamá. Los atletas la verán y se les avisará a esa hora.</p>
                  </div>
                )}
              </div>
            )}
            <div>
              <FieldLabel>Tiempo para responder</FieldLabel>
              <div className="mt-1.5 flex flex-wrap gap-2">
                {durationOptions.map((d) => (
                  <Segment
                    key={d.value}
                    active={schedule.openHours === d.value}
                    disabled={d.value <= elapsedHours}
                    label={d.label}
                    onClick={() => setSchedule({ ...schedule, openHours: d.value })}
                  />
                ))}
              </div>
              <p className="mt-2 text-xs text-[var(--ax-muted)]">
                Cuenta desde que se envía. Al cumplirse, la encuesta se cierra y ya no se puede responder.
                {editing && ' El cambio ajusta también el periodo que siga abierto; los ya cerrados no cambian.'}
              </p>
              {elapsedHours > 0 && (
                <p className="mt-1 text-xs text-[var(--ax-muted)]">
                  Lleva {Math.floor(elapsedHours)} h abierta, así que los tiempos menores ya no se pueden elegir: la dejarían vencida.
                </p>
              )}
            </div>
            <label className="flex items-center gap-2 text-sm text-[var(--ax-text)]"><input type="checkbox" checked={form.anonymous} onChange={(e) => setForm({ ...form, anonymous: e.target.checked })} />Respuestas anónimas (no se muestra quién respondió)</label>

            {editing?.locked ? (
              <div className="grid gap-3">
                <FieldLabel>Preguntas</FieldLabel>
                <Notice tone="neutral" icon={Info}>Esta encuesta ya tiene respuestas, así que sus preguntas no se pueden cambiar: se perderían las respuestas enviadas. Lo demás sí se puede editar.</Notice>
                <ul className="grid gap-2">
                  {questions.map((q, index) => (
                    <li key={index} className="rounded-[12px] border border-[var(--ax-line)] p-3 text-sm text-[var(--ax-text-secondary)]">
                      <span className="font-semibold text-[var(--ax-text)]">{index + 1}. {q.label}</span>
                      <span className="ml-2 text-[var(--ax-muted)]">{questionTypes.find((t) => t.value === q.type)?.label ?? q.type}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
            <div className="grid gap-3">
              <FieldLabel>Preguntas</FieldLabel>
              {questions.map((q, index) => (
                <div key={index} className="grid gap-3 rounded-[12px] border border-[var(--ax-line)] p-3">
                  <div className="grid gap-3 sm:grid-cols-[1fr_220px]">
                    <input className={inputClass} value={q.label} placeholder={`Pregunta ${index + 1}`} onChange={(e) => updateQuestion(index, { label: e.target.value })} />
                    <TypePicker value={q.type} onChange={(type) => updateQuestion(index, { type })} />
                  </div>
                  {choiceTypes.includes(q.type) && (
                    <div className="grid gap-2">
                      {q.options.map((option, oi) => (
                        <div key={oi} className="flex items-center gap-2">
                          {q.type === 'casillas'
                            ? <span aria-hidden="true" className="h-4 w-4 shrink-0 rounded-[4px] border border-[var(--ax-line-strong)]" />
                            : <span aria-hidden="true" className="h-4 w-4 shrink-0 rounded-full border border-[var(--ax-line-strong)]" />}
                          <input
                            className={inputClass}
                            value={option}
                            placeholder={`Opción ${oi + 1}`}
                            aria-label={`Opción ${oi + 1}`}
                            onChange={(e) => updateOption(index, oi, e.target.value)}
                          />
                          <button
                            type="button"
                            aria-label={`Quitar opción ${oi + 1}`}
                            onClick={() => removeOption(index, oi)}
                            className="shrink-0 cursor-pointer rounded-[8px] p-1.5 text-[var(--ax-muted)] transition-colors hover:bg-[var(--ax-hover)] hover:text-[var(--ax-text)]"
                          >
                            <X size={16} aria-hidden="true" />
                          </button>
                        </div>
                      ))}
                      <div><Button variant="secondary" size="sm" onClick={() => addOption(index)}><Plus size={14} /> Agregar opción</Button></div>
                    </div>
                  )}
                  {(q.type === 'escala' || q.type === 'numero') && (
                    <div className="flex items-center gap-2 text-sm text-[var(--ax-text)]">
                      <span>Mínimo</span><input className={`${inputClass} w-24`} type="number" value={q.min} onChange={(e) => updateQuestion(index, { min: e.target.value })} />
                      <span>Máximo</span><input className={`${inputClass} w-24`} type="number" value={q.max} onChange={(e) => updateQuestion(index, { max: e.target.value })} />
                    </div>
                  )}
                  <div className="flex items-center justify-between gap-2">
                    <label className="flex items-center gap-2 text-sm text-[var(--ax-text)]"><input type="checkbox" checked={q.required} onChange={(e) => updateQuestion(index, { required: e.target.checked })} />Obligatoria</label>
                    <button type="button" aria-label="Quitar pregunta" onClick={() => setQuestions((c) => c.filter((_, i) => i !== index))} className="cursor-pointer text-[var(--ax-muted)] hover:text-[var(--ax-text)]"><Trash2 size={16} /></button>
                  </div>
                </div>
              ))}
              <div><Button variant="secondary" onClick={() => setQuestions((c) => [...c, emptyQuestion()])}><Plus size={14} /> Agregar pregunta</Button></div>
            </div>
            )}
            <div className="flex justify-end gap-2">
              {editing && <Button variant="secondary" onClick={closeBuilder}>Cancelar</Button>}
              <Button variant="primary" onClick={() => void save()}>{editing ? 'Guardar cambios' : form.kind === 'no_fija' ? (program.later ? 'Programar' : 'Publicar') : 'Crear encuesta'}</Button>
            </div>
          </div>
        )}
        {!creating && (surveys.length === 0 ? (
          <div className="mt-4"><EmptyState icon={ClipboardList} title="Sin encuestas" description="Crea la primera encuesta de esfuerzo del equipo." /></div>
        ) : (
          <ul className="mt-4 grid gap-2">
            {surveys.map((s) => (
              <li key={s.id} className={`rounded-[12px] border bg-[var(--ax-surface)] p-3 transition-colors ${openSurvey === s.id ? 'border-[var(--ax-accent-line)]' : 'border-[var(--ax-line)]'}`}>
                <div className="flex items-center gap-2">
                  <button type="button" aria-expanded={openSurvey === s.id} onClick={() => toggleSurvey(s.id)} className="flex min-w-0 flex-1 cursor-pointer items-center justify-between gap-3 text-left">
                    <span className="truncate text-sm font-semibold text-[var(--ax-text)]">{s.title}</span>
                    <Badge tone={s.kind === 'fija' ? 'success' : 'neutral'}>{s.kind === 'fija' ? `Fija · ${frequencyLabels[s.frequency ?? ''] ?? ''}` : 'No fija'}</Badge>
                  </button>
                  <button
                    type="button"
                    aria-label={`Editar ${s.title}`}
                    title="Editar"
                    onClick={() => void startEdit(s.id)}
                    className="shrink-0 cursor-pointer rounded-[10px] border border-[var(--ax-line)] p-2 text-[var(--ax-muted)] transition-colors hover:border-[var(--ax-line-strong)] hover:text-[var(--ax-text)]"
                  >
                    <Pencil size={16} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Eliminar ${s.title}`}
                    title="Eliminar"
                    onClick={() => setConfirmDelete(confirmDelete === s.id ? null : s.id)}
                    className="shrink-0 cursor-pointer rounded-[10px] border border-[var(--ax-line)] p-2 text-[var(--ax-muted)] transition-colors hover:border-[var(--ax-danger-text)] hover:text-[var(--ax-danger-text)]"
                  >
                    <Trash2 size={16} aria-hidden="true" />
                  </button>
                </div>
                {confirmDelete === s.id && (
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface-sunken)] p-3">
                    <p className="text-sm text-[var(--ax-text-secondary)]">¿Eliminar «{s.title}»? Se borran también sus periodos y las respuestas enviadas. No se puede deshacer.</p>
                    <div className="flex gap-2">
                      <Button variant="secondary" onClick={() => setConfirmDelete(null)}>Cancelar</Button>
                      <Button variant="danger" onClick={() => void removeSurvey(s.id)}>Eliminar</Button>
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
        ))}
      </Card>

      {load && (
        <Card>
          <CardHeader id="resumen-carga" title="Resumen de carga" subtitle="Promedio de las encuestas fijas (escala 0–10)." />
          <div className="mt-4 grid gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.12em] text-[var(--ax-muted)]">Promedio del equipo</p>
              <p className="font-display text-5xl font-black text-[var(--ax-text)]">{load.team_average ?? '—'}</p>
            </div>
            {load.athletes.length === 0 ? (
              <EmptyState icon={ClipboardList} title="Sin respuestas todavía" description="El resumen aparece cuando los atletas respondan encuestas fijas." />
            ) : (
              <ul className="grid gap-2">
                {load.athletes.map((a) => (
                  <li key={a.athlete_id} className="flex flex-wrap items-center gap-3 rounded-[12px] border border-[var(--ax-line)] bg-[var(--ax-surface)] p-3">
                    <span className="min-w-0 flex-1 text-sm font-semibold text-[var(--ax-text)]">{a.name}</span>
                    <span className="text-sm text-[var(--ax-text-secondary)]">Promedio: <span className="font-semibold text-[var(--ax-text)]">{a.average ?? '—'}</span></span>
                    <span className="text-sm text-[var(--ax-muted)]">Respuestas: {a.responses}</span>
                    <span className="text-sm text-[var(--ax-muted)]">Última: {a.last_value ?? '—'}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Card>
      )}

      {openSurvey && !creating && <SurveyResults surveyId={openSurvey} />}
    </div>
  )
}
