'use client'

import { Dumbbell, FileText, Pencil, Plus, Search, Trash2, X } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { AccountContext, loadAccountContexts } from '../../lib/account-contexts'
import { supabase } from '../../lib/supabase'
import { Badge, Button, Card, CardHeader, EmptyState, Notice, PageHeader, Segment, inputClass, FieldLabel } from '../mi-equipo/ui'
import { PersonaShell } from './persona-ui'
import { abrirPlanSesion, subirArchivo } from '../../lib/file-upload'
import { PersonaViewSwitcher } from '../persona-view-switcher'

type Division = { id: string; name: string }
type Exercise = { name: string; detail: string }
type Session = {
  id: string; team_id: string; division_id: string | null; title: string; starts_at: string
  notes: string | null
  calendar_event_id: string | null; occurrence_date: string | null
  plan_path: string | null; plan_mime: string | null; plan_nombre: string | null
  exercises: Array<{ id: string; name: string; detail: string | null; position: number }>
}
type OpcionEvento = { evento: string; titulo: string; tipo: string; inicia: string; fecha: string }
type Response = { session_id: string; user_id: string; status: 'voy' | 'tal_vez' | 'no_voy' }
type Template = { id: string; name: string; exercises: Exercise[]; plan_path: string | null; plan_mime: string | null; plan_nombre: string | null }

const responseLabels: Record<Response['status'], string> = { voy: 'Voy', tal_vez: 'Tal vez', no_voy: 'No voy' }

// Fecha corta de un evento, para la lista del buscador.
function fechaEvento(value: string) {
  return new Date(value).toLocaleString('es-PA', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
}

function formatDate(value: string) {
  return new Date(value).toLocaleString('es-PA', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
}

// Entrenamientos (Free): el entrenador planifica sesiones, plantillas y asigna por división; el atleta responde.
function MarcoIncrustado({ children }: { children: ReactNode }) {
  return <div className="grid gap-5">{children}</div>
}

// `incrustado` lo usa la pestaña de Entrenamiento: sin marco propio ni conmutador
// de rol, porque la página ya los pone.
export function TrainingPanel({ incrustado = false }: { incrustado?: boolean } = {}) {
  const [teams, setTeams] = useState<AccountContext[]>([])
  const [teamId, setTeamId] = useState('')
  const [role, setRole] = useState<'atleta' | 'entrenador' | null>(null)
  const [sessions, setSessions] = useState<Session[]>([])
  const [responses, setResponses] = useState<Response[]>([])
  const [divisions, setDivisions] = useState<Division[]>([])
  const [templates, setTemplates] = useState<Template[]>([])
  const [userId, setUserId] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [eventos, setEventos] = useState<OpcionEvento[]>([])
  const [buscaEvento, setBuscaEvento] = useState('')
  const [totalEventos, setTotalEventos] = useState(0)
  const [hayMasEventos, setHayMasEventos] = useState(false)
  const [filtroEvento, setFiltroEvento] = useState<'todos' | 'training' | 'match'>('todos')
  // El entrenador puede enlazar a un evento que ya existe o crear uno nuevo desde aquí.
  const [modoEvento, setModoEvento] = useState<'buscar' | 'nuevo'>('buscar')
  const [nuevoEvento, setNuevoEvento] = useState({
    tipo: 'training', fecha: '', inicio: '18:00', fin: '19:30',
    lugar: '', repetir: 'none', hasta: '',
  })
  const [editando, setEditando] = useState<string | null>(null)
  const [archivo, setArchivo] = useState<File | null>(null)
  // Documento heredado de una plantilla: ya está en R2, no hay que subirlo otra vez.
  const [planPlantilla, setPlanPlantilla] = useState<{ path: string; mime: string | null; nombre: string | null } | null>(null)
  const [guardando, setGuardando] = useState(false)
  // La sesión es el plan del entrenador: o se sube un documento, o se escribe a mano.
  const [modo, setModo] = useState<'elegir' | 'manual' | 'documento'>('elegir')
  const [form, setForm] = useState({ title: '', starts: '', notes: '', division: '', evento: '', exercises: [{ name: '', detail: '' }] as Exercise[] })

  useEffect(() => {
    let active = true
    async function load() {
      if (!supabase) return
      const { data } = await supabase.auth.getUser()
      if (!data.user) return
      const todos = (await loadAccountContexts(data.user.id)).filter((c) => c.contextType === 'team' && c.teamId && (c.role === 'atleta' || c.role === 'entrenador'))
      // Una persona puede ser atleta y entrenador del mismo equipo: se deja una sola
      // entrada por equipo, quedándose con el rol de entrenador si lo tiene.
      const porEquipo = new Map<string, AccountContext>()
      for (const c of todos) {
        const previo = porEquipo.get(c.teamId as string)
        if (!previo || (previo.role !== 'entrenador' && c.role === 'entrenador')) porEquipo.set(c.teamId as string, c)
      }
      const contexts = Array.from(porEquipo.values())
      if (!active) return
      setUserId(data.user.id)
      setTeams(contexts)
      setTeamId(contexts[0]?.teamId ?? '')
      setRole(contexts[0]?.role === 'entrenador' ? 'entrenador' : 'atleta')
    }
    void load()
    return () => { active = false }
  }, [])

  const current = teams.find((c) => c.teamId === teamId)
  const isCoach = current?.role === 'entrenador'

  async function refresh() {
    if (!supabase || !teamId) return
    const [{ data: rows, error: sErr }, { data: divs }, { data: tpl }] = await Promise.all([
      supabase.from('team_training_sessions').select('id, team_id, division_id, title, starts_at, notes, calendar_event_id, occurrence_date, plan_path, plan_mime, plan_nombre, team_training_exercises(id, name, detail, position)').eq('team_id', teamId).order('starts_at', { ascending: false }),
      supabase.from('team_division_catalog').select('id, name').eq('team_id', teamId),
      supabase.from('team_training_templates').select('id, name, exercises, plan_path, plan_mime, plan_nombre').eq('team_id', teamId).order('created_at', { ascending: false }),
    ])
    if (sErr) { setError(sErr.message); return }
    const list = (rows ?? []).map((r: any) => ({ ...r, exercises: [...(r.team_training_exercises ?? [])].sort((a: any, b: any) => a.position - b.position) })) as Session[]
    setSessions(list)
    setDivisions((divs ?? []) as Division[])
    setTemplates((tpl ?? []) as Template[])
    const ids = list.map((s) => s.id)
    if (ids.length) {
      const { data: resp } = await supabase.from('team_training_responses').select('session_id, user_id, status').in('session_id', ids)
      setResponses((resp ?? []) as Response[])
    } else setResponses([])
  }

  useEffect(() => { void refresh() }, [teamId]) // eslint-disable-line react-hooks/exhaustive-deps

  // Eventos del calendario a los que se puede enlazar la sesión.
  // La búsqueda la hace el servidor: así no hay tope útil de eventos y se encuentran
  // también los lejanos, que no caben en la lista inicial.
  useEffect(() => {
    if (!supabase || !teamId) { setEventos([]); setTotalEventos(0); setHayMasEventos(false); return }
    const espera = window.setTimeout(() => {
      void (async () => {
        const { data } = await supabase.rpc('team_calendar_options', {
          p_team: teamId,
          p_busca: buscaEvento.trim() || null,
        })
        const r = (data ?? {}) as { opciones?: OpcionEvento[]; total?: number; hay_mas?: boolean }
        setEventos(r.opciones ?? [])
        setTotalEventos(r.total ?? 0)
        setHayMasEventos(Boolean(r.hay_mas))
      })()
    }, buscaEvento ? 250 : 0)
    return () => window.clearTimeout(espera)
  }, [teamId, buscaEvento])

  async function respond(sessionId: string, status: Response['status']) {
    if (!supabase) return
    const { error: rErr } = await supabase.from('team_training_responses').upsert({ session_id: sessionId, user_id: userId, status, updated_at: new Date().toISOString() }, { onConflict: 'session_id,user_id' })
    if (rErr) return setError(rErr.message)
    setMessage('Respuesta guardada.')
    await refresh()
  }

  function limpiar() {
    setForm({ title: '', starts: '', notes: '', division: '', evento: '', exercises: [{ name: '', detail: '' }] })
    setArchivo(null)
    setPlanPlantilla(null)
    setEditando(null)
    setModo('elegir')
    setModoEvento('buscar')
    setNuevoEvento({ tipo: 'training', fecha: '', inicio: '18:00', fin: '19:30', lugar: '', repetir: 'none', hasta: '' })
  }

  function editarSesion(s: Session) {
    setEditando(s.id)
    setModo(s.plan_path ? 'documento' : 'manual')
    setArchivo(null)
    setForm({
      title: s.title,
      starts: new Date(new Date(s.starts_at).getTime() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16),
      notes: s.notes ?? '',
      division: s.division_id ?? '',
      evento: s.calendar_event_id ?? '',
      exercises: s.exercises.length ? s.exercises.map((e) => ({ name: e.name, detail: e.detail ?? '' })) : [{ name: '', detail: '' }],
    })
    setError('')
    setMessage('')
  }

  async function saveSession() {
    if (!supabase || !teamId) return
    if (!form.title.trim()) return setError('Ponle un título a la sesión.')
    if (modoEvento === 'buscar' && !form.evento && !form.starts) return setError('Elige la fecha o enlaza la sesión a un evento del calendario.')
    if (modo === 'documento' && !archivo && !planPlantilla && !editando) return setError('Elige el documento del plan.')
    setGuardando(true)
    setError('')

    let planPath: string | null = null
    let planMime: string | null = null
    let planNombre: string | null = null
    if (modo === 'documento' && !archivo && planPlantilla) {
      planPath = planPlantilla.path
      planMime = planPlantilla.mime
      planNombre = planPlantilla.nombre
    }
    if (modo === 'documento' && archivo) {
      try {
        const seguro = archivo.name.replace(/[^\w.-]/g, '_')
        const ruta = `sesiones/${teamId}/${crypto.randomUUID()}-${seguro}`
        await subirArchivo({ archivo, tipo: 'sesion', ruta, equipo: teamId })
        planPath = ruta
        planMime = archivo.type
        planNombre = archivo.name
      } catch (fallo) {
        setGuardando(false)
        return setError(fallo instanceof Error ? fallo.message : 'No se pudo subir el documento.')
      }
    }

    // Si se pidió un evento nuevo, se crea primero y la sesión queda enlazada a él.
    let eventoId: string | null = form.evento || null
    let fechaEvento: string | null = eventos.find((e) => e.evento === form.evento)?.fecha ?? null
    if (modoEvento === 'nuevo') {
      if (!nuevoEvento.fecha) { setGuardando(false); return setError('Elige la fecha del evento nuevo.') }
      const inicia = new Date(`${nuevoEvento.fecha}T${nuevoEvento.inicio}`)
      const termina = new Date(`${nuevoEvento.fecha}T${nuevoEvento.fin}`)
      if (Number.isNaN(inicia.getTime()) || termina <= inicia) {
        setGuardando(false)
        return setError('Revisa la hora del evento: el fin debe ser posterior al inicio.')
      }
      const { data: creado, error: evErr } = await supabase.rpc('calendar_save_team_event_v4', {
        p_id: null,
        p_team: teamId,
        p_title: form.title.trim(),
        p_description: form.notes || null,
        p_location: nuevoEvento.lugar || null,
        p_event_type: nuevoEvento.tipo,
        p_starts: inicia.toISOString(),
        p_ends: termina.toISOString(),
        p_division: form.division || null,
        p_audience: form.division ? 'division' : 'team',
        p_audience_users: null,
        p_repeat: nuevoEvento.repetir,
        p_repeat_until: nuevoEvento.repetir === 'none' || !nuevoEvento.hasta ? null : new Date(`${nuevoEvento.hasta}T23:59:59`).toISOString(),
        p_reminders: null,
      })
      if (evErr) { setGuardando(false); return setError(evErr.message) }
      eventoId = creado as string
      fechaEvento = nuevoEvento.fecha
    }

    const { error: sErr } = await supabase.rpc('save_training_session', {
      p_team: teamId,
      p_titulo: form.title,
      p_inicia: form.starts ? new Date(form.starts).toISOString() : null,
      p_division: form.division || null,
      p_notas: form.notes || null,
      p_ejercicios: modo === 'manual' ? form.exercises.filter((e) => e.name.trim()) : null,
      p_evento: eventoId,
      p_fecha: fechaEvento,
      p_plan_path: planPath,
      p_plan_mime: planMime,
      p_plan_nombre: planNombre,
      p_sesion: editando,
    })
    setGuardando(false)
    if (sErr) return setError(sErr.message)
    setMessage(editando ? 'Sesión actualizada.' : 'Sesión creada.')
    limpiar()
    await refresh()
  }

  async function abrirPlan(ruta: string) {
    try {
      await abrirPlanSesion(ruta)
    } catch (fallo) {
      setError(fallo instanceof Error ? fallo.message : 'No se pudo abrir el plan.')
    }
  }

  async function saveTemplate() {
    if (!supabase || !teamId) return
    if (!form.title.trim()) return setError('Pon un título para guardar la plantilla.')
    setGuardando(true)
    setError('')

    // En modo documento la plantilla guarda el archivo; si es nuevo, se sube antes.
    let planPath = planPlantilla?.path ?? null
    let planMime = planPlantilla?.mime ?? null
    let planNombre = planPlantilla?.nombre ?? null
    if (modo === 'documento') {
      if (archivo) {
        try {
          const seguro = archivo.name.replace(/[^\w.-]/g, '_')
          const ruta = `sesiones/${teamId}/${crypto.randomUUID()}-${seguro}`
          await subirArchivo({ archivo, tipo: 'sesion', ruta, equipo: teamId })
          planPath = ruta
          planMime = archivo.type
          planNombre = archivo.name
        } catch (fallo) {
          setGuardando(false)
          return setError(fallo instanceof Error ? fallo.message : 'No se pudo subir el documento.')
        }
      }
      if (!planPath) { setGuardando(false); return setError('Elige el documento de la plantilla.') }
    }

    const { error: tErr } = await supabase.rpc('save_training_template', {
      p_team: teamId,
      p_nombre: form.title,
      p_ejercicios: modo === 'manual' ? form.exercises.filter((e) => e.name.trim()) : null,
      p_plan_path: modo === 'documento' ? planPath : null,
      p_plan_mime: modo === 'documento' ? planMime : null,
      p_plan_nombre: modo === 'documento' ? planNombre : null,
    })
    setGuardando(false)
    if (tErr) return setError(tErr.message)
    setMessage('Plantilla guardada.')
    await refresh()
  }

  async function removeSession(id: string) {
    if (!supabase) return
    const { error: dErr } = await supabase.from('team_training_sessions').delete().eq('id', id)
    if (dErr) return setError(dErr.message)
    await refresh()
  }

  const myResponse = (sessionId: string) => responses.find((r) => r.session_id === sessionId && r.user_id === userId)?.status
  const countFor = (sessionId: string, status: Response['status']) => responses.filter((r) => r.session_id === sessionId && r.status === status).length

  const elegido = eventos.find((e) => e.evento === form.evento) ?? null
  // Con muchos eventos el desplegable nativo no sirve: se busca por nombre y se filtra por tipo.
  const eventosFiltrados = eventos.filter((e) => filtroEvento === 'todos' || e.tipo === filtroEvento)

  const Marco = incrustado ? MarcoIncrustado : PersonaShell

  return (
    <Marco>
      {!incrustado && <PersonaViewSwitcher active={role === 'entrenador' ? 'entrenador' : 'atleta'} />}
      {!incrustado && <PageHeader title="Entrenamientos" description={isCoach ? 'Planifica sesiones, ejercicios y plantillas, y asígnalas a tu división.' : 'Los entrenamientos que te asigna tu entrenador. Confirma si vas a cada uno.'} />}
      {error && <Notice tone="danger" icon={Dumbbell}>{error}</Notice>}
      {message && <Notice tone="success" icon={Dumbbell}>{message}</Notice>}
      {teams.length > 1 && (
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Equipo">
          {teams.map((t) => <Segment key={t.id} active={t.teamId === teamId} label={t.name} onClick={() => { setTeamId(t.teamId as string); setRole(t.role === 'entrenador' ? 'entrenador' : 'atleta') }} />)}
        </div>
      )}

      {isCoach && (
        <Card labelledBy="nueva-sesion">
          <CardHeader
            id="nueva-sesion"
            title={editando ? 'Editar sesión' : 'Nueva sesión'}
            subtitle="La sesión es tu plan de entrenamiento. Puedes subir un documento o escribirlo aquí."
            actions={editando ? <Button variant="secondary" onClick={limpiar}>Cancelar edición</Button> : undefined}
          />
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="block"><FieldLabel>Título</FieldLabel><input className={inputClass} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Fuerza tren inferior" /></label>
            <div className="block">
              <FieldLabel>Enlazar a un evento del calendario</FieldLabel>
              {elegido ? (
                <div className="mt-1.5 flex flex-wrap items-center gap-2 rounded-[10px] border border-[var(--ax-accent-line)] bg-[var(--ax-accent-soft)] px-3 py-2.5">
                  <span className="min-w-0 flex-1 truncate text-sm font-semibold text-[var(--ax-text)]">
                    {elegido.tipo === 'match' ? 'Partido' : 'Entrenamiento'} · {elegido.titulo}
                  </span>
                  <span className="text-xs text-[var(--ax-muted)]">{fechaEvento(elegido.inicia)}</span>
                  <button type="button" aria-label="Quitar el enlace" onClick={() => setForm({ ...form, evento: '' })} className="cursor-pointer rounded-[8px] p-1 text-[var(--ax-muted)] hover:text-[var(--ax-text)]">
                    <X size={14} aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <div className="mt-1.5 grid gap-2">
                  <div className="flex flex-wrap gap-2">
                    <Segment active={modoEvento === 'buscar'} label="Buscar uno existente" onClick={() => setModoEvento('buscar')} />
                    <Segment active={modoEvento === 'nuevo'} label="Crear evento nuevo" onClick={() => setModoEvento('nuevo')} />
                  </div>

                  {modoEvento === 'nuevo' ? (
                    <div className="grid gap-3 rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface-sunken)] p-3">
                      <p className="text-xs text-[var(--ax-muted)]">Se crea la actividad en el calendario del equipo con el título de la sesión, y la sesión queda enlazada.</p>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <label className="block"><FieldLabel>Tipo de actividad</FieldLabel>
                          <select className={inputClass} value={nuevoEvento.tipo} onChange={(e) => setNuevoEvento({ ...nuevoEvento, tipo: e.target.value })}>
                            <option value="training">Entrenamiento</option>
                            <option value="match">Partido</option>
                            <option value="meeting">Reunión</option>
                            <option value="other">Otra actividad</option>
                          </select>
                        </label>
                        <label className="block"><FieldLabel>Fecha</FieldLabel>
                          <input type="date" className={inputClass} value={nuevoEvento.fecha} onChange={(e) => setNuevoEvento({ ...nuevoEvento, fecha: e.target.value })} />
                        </label>
                        <label className="block"><FieldLabel>Hora de inicio</FieldLabel>
                          <input type="time" className={inputClass} value={nuevoEvento.inicio} onChange={(e) => setNuevoEvento({ ...nuevoEvento, inicio: e.target.value })} />
                        </label>
                        <label className="block"><FieldLabel>Hora de fin</FieldLabel>
                          <input type="time" className={inputClass} value={nuevoEvento.fin} onChange={(e) => setNuevoEvento({ ...nuevoEvento, fin: e.target.value })} />
                        </label>
                        <label className="block"><FieldLabel>Lugar (opcional)</FieldLabel>
                          <input className={inputClass} value={nuevoEvento.lugar} placeholder="Cancha 1, gimnasio…" onChange={(e) => setNuevoEvento({ ...nuevoEvento, lugar: e.target.value })} />
                        </label>
                        <label className="block"><FieldLabel>Repetir</FieldLabel>
                          <select className={inputClass} value={nuevoEvento.repetir} onChange={(e) => setNuevoEvento({ ...nuevoEvento, repetir: e.target.value })}>
                            <option value="none">No se repite</option>
                            <option value="weekly">Cada semana</option>
                            <option value="monthly">Cada mes</option>
                          </select>
                        </label>
                        {nuevoEvento.repetir !== 'none' && (
                          <label className="block"><FieldLabel>Repetir hasta</FieldLabel>
                            <input type="date" className={inputClass} value={nuevoEvento.hasta} onChange={(e) => setNuevoEvento({ ...nuevoEvento, hasta: e.target.value })} />
                          </label>
                        )}
                      </div>
                    </div>
                  ) : (
                  <>
                  <label className="relative block">
                    <span className="sr-only">Buscar evento</span>
                    <Search size={15} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ax-muted)]" />
                    <input className={`${inputClass} pl-9`} value={buscaEvento} placeholder="Buscar por nombre…" onChange={(e) => setBuscaEvento(e.target.value)} />
                  </label>
                  <div className="flex flex-wrap gap-2">
                    <Segment active={filtroEvento === 'todos'} label="Todos" onClick={() => setFiltroEvento('todos')} />
                    <Segment active={filtroEvento === 'training'} label="Entrenamientos" onClick={() => setFiltroEvento('training')} />
                    <Segment active={filtroEvento === 'match'} label="Partidos" onClick={() => setFiltroEvento('match')} />
                  </div>
                  {eventosFiltrados.length === 0 ? (
                    <p className="text-xs text-[var(--ax-muted)]">
                      {buscaEvento.trim() ? 'Ningún evento coincide. Prueba con otro nombre.' : 'Este equipo no tiene eventos próximos. Busca por nombre o pon la fecha a mano.'}
                    </p>
                  ) : (
                    <ul className="max-h-56 overflow-y-auto rounded-[10px] border border-[var(--ax-line)]">
                      {eventosFiltrados.map((ev) => (
                        <li key={`${ev.evento}-${ev.fecha}`}>
                          <button
                            type="button"
                            onClick={() => setForm({ ...form, evento: ev.evento })}
                            className="flex w-full cursor-pointer items-center gap-3 border-b border-[var(--ax-line)] px-3 py-2.5 text-left last:border-b-0 hover:bg-[var(--ax-hover)]"
                          >
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-sm font-semibold text-[var(--ax-text)]">{ev.titulo}</span>
                              <span className="block text-xs text-[var(--ax-muted)]">{ev.tipo === 'match' ? 'Partido' : 'Entrenamiento'} · {fechaEvento(ev.inicia)}</span>
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                  <p className="text-xs text-[var(--ax-muted)]">
                    {hayMasEventos
                      ? `Se muestran ${eventos.length} de ${totalEventos}. Escribe el nombre para encontrar el que buscas.`
                      : `${totalEventos} evento${totalEventos === 1 ? '' : 's'}${buscaEvento.trim() ? ' coinciden' : ' próximos'}.`}
                    {' '}Si no enlazas ninguno, pon la fecha a mano.
                  </p>
                  </>
                  )}
                </div>
              )}
            </div>
            {!form.evento && modoEvento === 'buscar' && (
              <label className="block"><FieldLabel>Fecha y hora</FieldLabel><input type="datetime-local" className={inputClass} value={form.starts} onChange={(e) => setForm({ ...form, starts: e.target.value })} /></label>
            )}
            <label className="block"><FieldLabel>Asignar a</FieldLabel>
              <select className={inputClass} value={form.division} onChange={(e) => setForm({ ...form, division: e.target.value })}>
                <option value="">Todo el equipo</option>
                {divisions.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </label>
          </div>

          {form.evento && <p className="mt-3 text-xs text-[var(--ax-muted)]">La fecha la toma del evento del calendario.</p>}

          <div className="mt-5">
            <FieldLabel>¿Cómo quieres hacer el plan?</FieldLabel>
            <div className="mt-1.5 flex flex-wrap gap-2">
              <Segment active={modo === 'documento'} label="Subir documento" onClick={() => setModo('documento')} />
              <Segment active={modo === 'manual'} label="Escribirlo aquí" onClick={() => setModo('manual')} />
            </div>
          </div>

          {modo === 'documento' && (
            <div className="mt-4 grid gap-2">
              <input className={inputClass} type="file" accept="application/pdf,image/jpeg,image/png" onChange={(e) => setArchivo(e.target.files?.[0] ?? null)} />
              {planPlantilla && !archivo && (
                <p className="text-xs text-[var(--ax-accent-text)]">Se usará el documento de la plantilla: {planPlantilla.nombre ?? 'documento'}. Elige un archivo solo si quieres reemplazarlo.</p>
              )}
              <p className="text-xs text-[var(--ax-muted)]">PDF o imagen, hasta 5 MB. El equipo lo abre desde aquí mismo.</p>
            </div>
          )}

          {modo === 'manual' && (
            <div className="mt-4 space-y-2">
              <FieldLabel>Ejercicios</FieldLabel>
              {form.exercises.map((ex, index) => (
                <div key={index} className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
                  <input className={inputClass} placeholder="Ejercicio" value={ex.name} onChange={(e) => setForm({ ...form, exercises: form.exercises.map((x, i) => i === index ? { ...x, name: e.target.value } : x) })} />
                  <input className={inputClass} placeholder="Series y descanso" value={ex.detail} onChange={(e) => setForm({ ...form, exercises: form.exercises.map((x, i) => i === index ? { ...x, detail: e.target.value } : x) })} />
                  <Button variant="ghost" icon={Trash2} aria-label="Quitar ejercicio" onClick={() => setForm({ ...form, exercises: form.exercises.filter((_, i) => i !== index) })} />
                </div>
              ))}
              <Button variant="secondary" icon={Plus} onClick={() => setForm({ ...form, exercises: [...form.exercises, { name: '', detail: '' }] })}>Agregar ejercicio</Button>

            </div>
          )}

          {modo !== 'elegir' && templates.length > 0 && (
            <div className="mt-4">
              <FieldLabel>Usar una plantilla</FieldLabel>
              <div className="mt-1.5 flex flex-wrap gap-2">
                {templates.map((t) => (
                  <Button
                    key={t.id}
                    variant="secondary"
                    onClick={() => {
                      if (t.plan_path) {
                        // Plantilla de documento: se reutiliza el archivo que ya está guardado.
                        setModo('documento')
                        setArchivo(null)
                        setPlanPlantilla({ path: t.plan_path, mime: t.plan_mime, nombre: t.plan_nombre })
                        setForm({ ...form, title: form.title || t.name })
                      } else {
                        setModo('manual')
                        setPlanPlantilla(null)
                        setForm({ ...form, title: form.title || t.name, exercises: t.exercises.length ? t.exercises : [{ name: '', detail: '' }] })
                      }
                    }}
                  >
                    {t.plan_path ? '📄 ' : ''}{t.name}
                  </Button>
                ))}
              </div>
            </div>
          )}

          {modo !== 'elegir' && (
            <div className="mt-5 flex flex-wrap gap-2.5">
              <Button variant="primary" disabled={guardando} onClick={() => void saveSession()}>{guardando ? 'Guardando…' : editando ? 'Guardar cambios' : 'Asignar sesión'}</Button>
              <Button variant="secondary" disabled={guardando} onClick={() => void saveTemplate()}>Guardar como plantilla</Button>
            </div>
          )}
        </Card>
      )}

      <Card labelledBy="sesiones">
        <CardHeader id="sesiones" title="Sesiones" subtitle={sessions.length ? `${sessions.length} programadas` : undefined} />
        {sessions.length === 0 ? (
          <div className="mt-4"><EmptyState icon={Dumbbell} title="Sin sesiones todavía" description={isCoach ? 'Cuando asignes una sesión, aparecerá aquí.' : 'Tu entrenador aún no ha programado entrenamientos.'} /></div>
        ) : (
          <ul className="mt-4 divide-y divide-[var(--ax-line)]">
            {sessions.map((s) => (
              <li key={s.id} className="space-y-3 py-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[var(--ax-text)]">{s.title}</p>
                    <p className="mt-0.5 text-xs text-[var(--ax-muted)]">{formatDate(s.starts_at)} · {s.division_id ? divisions.find((d) => d.id === s.division_id)?.name ?? 'División' : 'Todo el equipo'}</p>
                    {s.calendar_event_id && <p className="mt-1 text-xs text-[var(--ax-accent-text)]">Enlazada al calendario</p>}
                  </div>
                  {isCoach ? (
                    <div className="flex items-center gap-2">
                      <Badge tone="neutral">{countFor(s.id, 'voy')} voy · {countFor(s.id, 'tal_vez')} tal vez · {countFor(s.id, 'no_voy')} no voy</Badge>
                      <Button variant="ghost" icon={Pencil} aria-label="Editar sesión" onClick={() => editarSesion(s)} />
                      <Button variant="ghost" icon={Trash2} aria-label="Borrar sesión" onClick={() => void removeSession(s.id)} />
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-2" role="group" aria-label="Tu respuesta">
                      {(Object.keys(responseLabels) as Response['status'][]).map((status) => (
                        <Segment key={status} active={myResponse(s.id) === status} label={responseLabels[status]} onClick={() => void respond(s.id, status)} />
                      ))}
                    </div>
                  )}
                </div>
                {s.plan_path && (
                  <Button variant="secondary" icon={FileText} onClick={() => void abrirPlan(s.plan_path as string)}>
                    Ver plan: {s.plan_nombre ?? 'documento'}
                  </Button>
                )}
                {s.exercises.length > 0 && (
                  <ol className="list-decimal space-y-1 pl-5 text-sm text-[var(--ax-text-secondary)]">
                    {s.exercises.map((ex) => <li key={ex.id}>{ex.name}{ex.detail ? <span className="text-[var(--ax-muted)]"> · {ex.detail}</span> : null}</li>)}
                  </ol>
                )}
              </li>
            ))}
          </ul>
        )}
      </Card>
    </Marco>
  )
}
