'use client'

import { useEffect, useState } from 'react'
import { supabase } from '../../../lib/supabase'
import { abrirPlanSesion } from '../../../lib/file-upload'
import { guardarPlantilla, guardarSesion, type EntradaGuardar } from './guardar-sesion'
import {
  eventoVacio, formularioVacio,
  type FiltroEvento, type FormularioSesion, type Modo, type ModoEvento, type NuevoEvento, type PlanPlantilla,
  type Response, type Session, type Template,
} from './types'
import { useEventosCalendario } from './use-eventos-calendario'
import { useEquipoEntrenamiento } from './use-equipo-entrenamiento'

export function useTrainingPanel() {
  const [teamId, setTeamId] = useState('')
  const equipo = useEquipoEntrenamiento(teamId, setTeamId)
  const { teams, role, setRole, userId, sessions, responses, divisions, templates, error, setError, refresh } = equipo
  const [message, setMessage] = useState('')
  const [buscaEvento, setBuscaEvento] = useState('')
  const { eventos, totalEventos, hayMasEventos } = useEventosCalendario(teamId, buscaEvento)
  const [filtroEvento, setFiltroEvento] = useState<FiltroEvento>('todos')
  const [modoEvento, setModoEvento] = useState<ModoEvento>('buscar')
  const [nuevoEvento, setNuevoEvento] = useState<NuevoEvento>(eventoVacio)
  const [editando, setEditando] = useState<string | null>(null)
  const [archivo, setArchivo] = useState<File | null>(null)
  // Documento heredado de una plantilla: ya está en R2, no hay que subirlo otra vez.
  const [planPlantilla, setPlanPlantilla] = useState<PlanPlantilla>(null)
  const [guardando, setGuardando] = useState(false)
  const [modo, setModo] = useState<Modo>('elegir')
  const [form, setForm] = useState<FormularioSesion>(formularioVacio)

  const current = teams.find((c) => c.teamId === teamId)
  const isCoach = current?.role === 'entrenador'

  useEffect(() => { void refresh() }, [teamId]) // eslint-disable-line react-hooks/exhaustive-deps

  async function respond(sessionId: string, status: Response['status']) {
    if (!supabase) return
    const { error: rErr } = await supabase
      .from('team_training_responses')
      .upsert(
        { session_id: sessionId, user_id: userId, status, updated_at: new Date().toISOString() },
        { onConflict: 'session_id,user_id' }
      )
    if (rErr) return setError(rErr.message)
    setMessage('Respuesta guardada.')
    await refresh()
  }

  function limpiar() {
    setForm(formularioVacio())
    setArchivo(null)
    setPlanPlantilla(null)
    setEditando(null)
    setModo('elegir')
    setModoEvento('buscar')
    setNuevoEvento(eventoVacio())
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

  // Guardar delega en guardar-sesion.ts; aquí solo se limpia y se recarga.
  async function saveSession() {
    setGuardando(true)
    setError('')
    const fallo = await guardarSesion(entrada())
    setGuardando(false)
    if (fallo) return setError(fallo)
    setMessage(editando ? 'Sesión actualizada.' : 'Sesión creada.')
    limpiar()
    await refresh()
  }

  async function saveTemplate() {
    setGuardando(true)
    setError('')
    const fallo = await guardarPlantilla(entrada())
    setGuardando(false)
    if (fallo) return setError(fallo)
    setMessage('Plantilla guardada.')
    await refresh()
  }

  async function abrirPlan(ruta: string) {
    try {
      await abrirPlanSesion(ruta)
    } catch (fallo) {
      setError(fallo instanceof Error ? fallo.message : 'No se pudo abrir el plan.')
    }
  }

  function entrada(): EntradaGuardar {
    return { teamId, form, modo, modoEvento, nuevoEvento, archivo, planPlantilla, editando, eventos }
  }

  async function removeSession(id: string) {
    if (!supabase) return
    const { error: dErr } = await supabase.from('team_training_sessions').delete().eq('id', id)
    if (dErr) return setError(dErr.message)
    await refresh()
  }

  function usarPlantilla(t: Template) {
    if (t.plan_path) {
      setModo('documento')
      setArchivo(null)
      setPlanPlantilla({ path: t.plan_path, mime: t.plan_mime, nombre: t.plan_nombre })
      setForm({ ...form, title: form.title || t.name })
    } else {
      setModo('manual')
      setPlanPlantilla(null)
      setForm({ ...form, title: form.title || t.name, exercises: t.exercises.length ? t.exercises : [{ name: '', detail: '' }] })
    }
  }

  const myResponse = (sessionId: string) => responses.find((r) => r.session_id === sessionId && r.user_id === userId)?.status
  const countFor = (sessionId: string, status: Response['status']) => responses.filter((r) => r.session_id === sessionId && r.status === status).length
  const elegido = eventos.find((e) => e.evento === form.evento) ?? null
  const eventosFiltrados = eventos.filter((e) => filtroEvento === 'todos' || e.tipo === filtroEvento)

  return {
    teams, teamId, setTeamId, role, setRole, isCoach, sessions, divisions, templates, error, setError, message,
    eventos, buscaEvento, setBuscaEvento, totalEventos, hayMasEventos, filtroEvento, setFiltroEvento, eventosFiltrados, elegido,
    modoEvento, setModoEvento, nuevoEvento, setNuevoEvento,
    editando, archivo, setArchivo, planPlantilla, guardando, modo, setModo, form, setForm,
    respond, limpiar, editarSesion, saveSession, saveTemplate, removeSession, abrirPlan, usarPlantilla,
    myResponse, countFor,
  }
}
