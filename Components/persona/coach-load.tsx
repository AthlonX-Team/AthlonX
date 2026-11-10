'use client'

import { ClipboardList, Info, Plus, Trash2 } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { AccountContext } from '../../lib/account-contexts'
import { loadAccountPlan, planFlag } from '../../lib/account-plans'
import { supabase } from '../../lib/supabase'
import { Badge, Button, Card, CardHeader, EmptyState, Notice, Segment, inputClass, FieldLabel } from '../mi-equipo/ui'

const questionTypes = [
  { value: 'escala', label: 'Escala 0–10' },
  { value: 'opcion_unica', label: 'Opción única' },
  { value: 'casillas', label: 'Casillas (varias)' },
  { value: 'desplegable', label: 'Desplegable' },
  { value: 'texto_corto', label: 'Texto corto' },
  { value: 'parrafo', label: 'Párrafo' },
  { value: 'si_no', label: 'Sí / No' },
  { value: 'numero', label: 'Número' },
  { value: 'fecha', label: 'Fecha' },
]
const choiceTypes = ['opcion_unica', 'casillas', 'desplegable']

type DraftQuestion = { type: string; label: string; required: boolean; options: string; min: string; max: string }
type SurveyRow = { id: string; title: string; kind: 'fija' | 'no_fija'; frequency: string | null; anonymous: boolean }
type LoadSummary = { team_average: number | null; athletes: Array<{ athlete_id: string; name: string; average: number | null; responses: number; last_value: number | null; last_at: string | null }> }
type Summary = {
  survey: SurveyRow
  occurrences: Array<{ id: string; period_key: string; closes_at: string; responded: number; average: number | null; responses: Array<{ athlete_id: string; name: string; scale: number | null }> | null }>
}

const emptyQuestion = (): DraftQuestion => ({ type: 'escala', label: '', required: false, options: '', min: '0', max: '10' })
const frequencyLabels: Record<string, string> = { por_sesion: 'Por sesión', semanal: 'Semanal', mensual: 'Mensual' }

// Gestión de carga del entrenador (Pro). Crea encuestas fijas (automáticas) o no fijas (una vez) y revisa sus respuestas.
export function CoachLoad({ teams }: { teams: AccountContext[] }) {
  const [teamId, setTeamId] = useState(teams[0]?.teamId ?? '')
  const [pro, setPro] = useState<boolean | null>(null)
  const [surveys, setSurveys] = useState<SurveyRow[]>([])
  const [summary, setSummary] = useState<Summary | null>(null)
  const [creating, setCreating] = useState(false)
  const [upgrade, setUpgrade] = useState(false)
  const [load, setLoad] = useState<LoadSummary | null>(null)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [form, setForm] = useState({ title: '', description: '', kind: 'fija' as 'fija' | 'no_fija', frequency: 'mensual', anonymous: false })
  const [questions, setQuestions] = useState<DraftQuestion[]>([emptyQuestion()])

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

  useEffect(() => { setSummary(null); void loadSurveys(teamId); void loadTeamSummary(teamId) }, [teamId, pro])

  async function openSummary(id: string) {
    if (!supabase) return
    const { data, error: summaryError } = await supabase.rpc('load_survey_summary', { p_survey: id })
    if (summaryError) return setError(summaryError.message)
    setSummary(data as Summary)
  }

  function updateQuestion(index: number, patch: Partial<DraftQuestion>) {
    setQuestions((current) => current.map((q, i) => (i === index ? { ...q, ...patch } : q)))
  }

  async function create() {
    if (!supabase || !teamId) return
    if (!form.title.trim()) return setError('Ponle un título a la encuesta.')
    if (form.kind === 'fija' && !form.frequency) return setError('Elige la frecuencia de la encuesta fija.')
    const cleaned = questions.filter((q) => q.label.trim())
    if (cleaned.length === 0) return setError('Agrega al menos una pregunta.')
    const payload = cleaned.map((q) => ({
      type: q.type,
      label: q.label.trim(),
      required: q.required,
      options: choiceTypes.includes(q.type) ? q.options.split(',').map((o) => o.trim()).filter(Boolean) : [],
      min: q.type === 'escala' || q.type === 'numero' ? Number(q.min) : null,
      max: q.type === 'escala' || q.type === 'numero' ? Number(q.max) : null,
    }))
    setError('')
    const { error: createError } = await supabase.rpc('create_load_survey', {
      p_team: teamId,
      p_title: form.title,
      p_description: form.description || null,
      p_kind: form.kind,
      p_frequency: form.kind === 'fija' ? form.frequency : null,
      p_anonymous: form.anonymous,
      p_questions: payload,
    })
    if (createError) return setError(createError.message)
    setMessage('Encuesta creada.')
    setCreating(false)
    setForm({ title: '', description: '', kind: 'fija', frequency: 'mensual', anonymous: false })
    setQuestions([emptyQuestion()])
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
        <CardHeader id="encuestas" title="Encuestas del equipo" subtitle={surveys.length ? `${surveys.length} creadas` : undefined} actions={<Button variant="primary" onClick={() => (pro === false ? setUpgrade(true) : setCreating((c) => !c))}>{creating ? 'Cerrar' : 'Generar encuesta'}</Button>} />
        {upgrade && pro === false && (
          <div className="mt-4"><Notice tone="neutral" icon={Info}>Para generar encuestas necesitas el plan Entrenador Pro. <Link href="/planes#personas" className="font-semibold text-[var(--ax-accent-text)] underline-offset-4 hover:underline">Mejora tu plan</Link>.</Notice></div>
        )}
        {creating && (
          <div className="mt-4 grid gap-4">
            <label className="block"><FieldLabel>Título *</FieldLabel><input className={inputClass} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Ej. Esfuerzo de octubre" /></label>
            <label className="block"><FieldLabel>Descripción (opcional)</FieldLabel><textarea className={inputClass} rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
            <div>
              <FieldLabel>Tipo (se elige al crear)</FieldLabel>
              <div className="mt-1.5 flex flex-wrap gap-2">
                <Segment active={form.kind === 'fija'} label="Fija (se envía sola)" onClick={() => setForm({ ...form, kind: 'fija' })} />
                <Segment active={form.kind === 'no_fija'} label="No fija (la creo cada vez)" onClick={() => setForm({ ...form, kind: 'no_fija' })} />
              </div>
            </div>
            {form.kind === 'fija' && (
              <div>
                <FieldLabel>Frecuencia automática</FieldLabel>
                <div className="mt-1.5 flex flex-wrap gap-2">
                  {Object.entries(frequencyLabels).map(([key, label]) => <Segment key={key} active={form.frequency === key} label={label} onClick={() => setForm({ ...form, frequency: key })} />)}
                </div>
              </div>
            )}
            <label className="flex items-center gap-2 text-sm text-[var(--ax-text)]"><input type="checkbox" checked={form.anonymous} onChange={(e) => setForm({ ...form, anonymous: e.target.checked })} />Respuestas anónimas (no se muestra quién respondió)</label>

            <div className="grid gap-3">
              <FieldLabel>Preguntas</FieldLabel>
              {questions.map((q, index) => (
                <div key={index} className="grid gap-3 rounded-[12px] border border-[var(--ax-line)] p-3">
                  <div className="grid gap-3 sm:grid-cols-[1fr_200px]">
                    <input className={inputClass} value={q.label} placeholder={`Pregunta ${index + 1}`} onChange={(e) => updateQuestion(index, { label: e.target.value })} />
                    <select className={inputClass} value={q.type} onChange={(e) => updateQuestion(index, { type: e.target.value })}>
                      {questionTypes.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                    </select>
                  </div>
                  {choiceTypes.includes(q.type) && (
                    <input className={inputClass} value={q.options} placeholder="Opciones separadas por coma. Ej. Bien, Regular, Mal" onChange={(e) => updateQuestion(index, { options: e.target.value })} />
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
            <div className="flex justify-end"><Button variant="primary" onClick={() => void create()}>Crear encuesta</Button></div>
          </div>
        )}
        {!creating && (surveys.length === 0 ? (
          <div className="mt-4"><EmptyState icon={ClipboardList} title="Sin encuestas" description="Crea la primera encuesta de esfuerzo del equipo." /></div>
        ) : (
          <ul className="mt-4 grid gap-2">
            {surveys.map((s) => (
              <li key={s.id}>
                <button type="button" onClick={() => void openSummary(s.id)} className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-[12px] border border-[var(--ax-line)] bg-[var(--ax-surface)] p-3 text-left hover:border-[var(--ax-line-strong)]">
                  <span className="text-sm font-semibold text-[var(--ax-text)]">{s.title}</span>
                  <Badge tone={s.kind === 'fija' ? 'success' : 'neutral'}>{s.kind === 'fija' ? `Fija · ${frequencyLabels[s.frequency ?? ''] ?? ''}` : 'No fija'}</Badge>
                </button>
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

      {summary && (
        <Card>
          <CardHeader id="resultados" title={summary.survey.title} subtitle={summary.survey.kind === 'fija' ? 'Fija: genera promedio por periodo.' : 'No fija: sin estadística, solo respuestas.'} />
          {summary.occurrences.length === 0 ? (
            <div className="mt-4"><EmptyState icon={ClipboardList} title="Sin periodos todavía" description="Aparecerán cuando la encuesta se abra para el equipo." /></div>
          ) : (
            <div className="mt-4 grid gap-3">
              {summary.occurrences.map((o) => (
                <div key={o.id} className="rounded-[12px] border border-[var(--ax-line)] p-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-sm font-semibold text-[var(--ax-text)]">{o.period_key}</span>
                    <span className="text-sm text-[var(--ax-muted)]">Respondieron: {o.responded}</span>
                    {summary.survey.kind === 'fija' && <span className="text-sm font-semibold text-[var(--ax-text)]">Promedio: {o.average ?? '—'}</span>}
                  </div>
                  {o.responses && o.responses.length > 0 && (
                    <ul className="mt-2 grid gap-1 text-sm text-[var(--ax-text-secondary)]">
                      {o.responses.map((r) => <li key={r.athlete_id}>{r.name}: {r.scale ?? 'respondió'}</li>)}
                    </ul>
                  )}
                  {summary.survey.anonymous && <p className="mt-2 text-xs text-[var(--ax-muted)]">Respuestas anónimas.</p>}
                </div>
              ))}
            </div>
          )}
        </Card>
      )}
    </div>
  )
}
