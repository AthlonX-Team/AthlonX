'use client'

import { subirArchivo } from '../../../lib/file-upload'
import { supabase } from '../../../lib/supabase'
import type { FormularioSesion, ModoEvento, Modo, NuevoEvento, PlanPlantilla, OpcionEvento } from './types'

// Todo lo que guardar necesita del panel, pasado de una vez: así se ve de qué depende.
export type EntradaGuardar = {
  teamId: string
  form: FormularioSesion
  modo: Modo
  modoEvento: ModoEvento
  nuevoEvento: NuevoEvento
  archivo: File | null
  planPlantilla: PlanPlantilla
  editando: string | null
  eventos: OpcionEvento[]
}

type Plan = { path: string | null; mime: string | null; nombre: string | null }

// Sube el documento nuevo y devuelve su ruta en R2.
async function subirDocumento(teamId: string, archivo: File): Promise<Plan> {
  const seguro = archivo.name.replace(/[^\w.-]/g, '_')
  const ruta = `sesiones/${teamId}/${crypto.randomUUID()}-${seguro}`
  await subirArchivo({ archivo, tipo: 'sesion', ruta, equipo: teamId })
  return { path: ruta, mime: archivo.type, nombre: archivo.name }
}

// Crea la actividad del calendario cuando se pidió un evento nuevo. Devuelve su id y fecha, o el error.
export async function crearEventoNuevo(
  teamId: string,
  form: FormularioSesion,
  nuevo: NuevoEvento,
): Promise<{ id: string; fecha: string } | string> {
  if (!supabase) return 'La conexión no está disponible.'
  if (!nuevo.fecha) return 'Elige la fecha del evento nuevo.'
  const inicia = new Date(`${nuevo.fecha}T${nuevo.inicio}`)
  const termina = new Date(`${nuevo.fecha}T${nuevo.fin}`)
  if (Number.isNaN(inicia.getTime()) || termina <= inicia) return 'Revisa la hora del evento: el fin debe ser posterior al inicio.'
  const { data: creado, error } = await supabase.rpc('calendar_save_team_event_v4', {
    p_id: null,
    p_team: teamId,
    p_title: form.title.trim(),
    p_description: form.notes || null,
    p_location: nuevo.lugar || null,
    p_event_type: nuevo.tipo,
    p_starts: inicia.toISOString(),
    p_ends: termina.toISOString(),
    p_division: form.division || null,
    p_audience: form.division ? 'division' : 'team',
    p_audience_users: null,
    p_repeat: nuevo.repetir,
    p_repeat_until: nuevo.repetir === 'none' || !nuevo.hasta ? null : new Date(`${nuevo.hasta}T23:59:59`).toISOString(),
    p_reminders: null,
  })
  if (error) return error.message
  return { id: creado as string, fecha: nuevo.fecha }
}

// Guarda la sesión (crear o editar). Devuelve el error para mostrarlo, o null si todo salió bien.
export async function guardarSesion(e: EntradaGuardar): Promise<string | null> {
  if (!supabase) return 'La conexión no está disponible.'
  if (!e.form.title.trim()) return 'Ponle un título a la sesión.'
  if (e.modoEvento === 'buscar' && !e.form.evento && !e.form.starts) return 'Elige la fecha o enlaza la sesión a un evento del calendario.'
  if (e.modo === 'documento' && !e.archivo && !e.planPlantilla && !e.editando) return 'Elige el documento del plan.'

  let plan: Plan = { path: null, mime: null, nombre: null }
  if (e.modo === 'documento' && !e.archivo && e.planPlantilla) {
    plan = { path: e.planPlantilla.path, mime: e.planPlantilla.mime, nombre: e.planPlantilla.nombre }
  }
  if (e.modo === 'documento' && e.archivo) {
    try {
      plan = await subirDocumento(e.teamId, e.archivo)
    } catch (fallo) {
      return fallo instanceof Error ? fallo.message : 'No se pudo subir el documento.'
    }
  }

  let eventoId: string | null = e.form.evento || null
  let fechaEvento: string | null = e.eventos.find((ev) => ev.evento === e.form.evento)?.fecha ?? null
  if (e.modoEvento === 'nuevo') {
    const creado = await crearEventoNuevo(e.teamId, e.form, e.nuevoEvento)
    if (typeof creado === 'string') return creado
    eventoId = creado.id
    fechaEvento = creado.fecha
  }

  const { error } = await supabase.rpc('save_training_session', {
    p_team: e.teamId,
    p_titulo: e.form.title,
    p_inicia: e.form.starts ? new Date(e.form.starts).toISOString() : null,
    p_division: e.form.division || null,
    p_notas: e.form.notes || null,
    p_ejercicios: e.modo === 'manual' ? e.form.exercises.filter((x) => x.name.trim()) : null,
    p_evento: eventoId,
    p_fecha: fechaEvento,
    p_plan_path: plan.path,
    p_plan_mime: plan.mime,
    p_plan_nombre: plan.nombre,
    p_sesion: e.editando,
  })
  return error ? error.message : null
}

// Guarda la plantilla: ejercicios o documento, nunca los dos. Devuelve el error o null.
export async function guardarPlantilla(e: EntradaGuardar): Promise<string | null> {
  if (!supabase) return 'La conexión no está disponible.'
  if (!e.form.title.trim()) return 'Pon un título para guardar la plantilla.'

  let planPath = e.planPlantilla?.path ?? null
  let planMime = e.planPlantilla?.mime ?? null
  let planNombre = e.planPlantilla?.nombre ?? null
  if (e.modo === 'documento') {
    if (e.archivo) {
      try {
        const nuevo = await subirDocumento(e.teamId, e.archivo)
        planPath = nuevo.path
        planMime = nuevo.mime
        planNombre = nuevo.nombre
      } catch (fallo) {
        return fallo instanceof Error ? fallo.message : 'No se pudo subir el documento.'
      }
    }
    if (!planPath) return 'Elige el documento de la plantilla.'
  }

  const { error } = await supabase.rpc('save_training_template', {
    p_team: e.teamId,
    p_nombre: e.form.title,
    p_ejercicios: e.modo === 'manual' ? e.form.exercises.filter((x) => x.name.trim()) : null,
    p_plan_path: e.modo === 'documento' ? planPath : null,
    p_plan_mime: e.modo === 'documento' ? planMime : null,
    p_plan_nombre: e.modo === 'documento' ? planNombre : null,
  })
  return error ? error.message : null
}
