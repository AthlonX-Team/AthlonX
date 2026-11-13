'use client'

import { useEffect, useState } from 'react'
import { supabase } from '../../../../lib/supabase'
import type { Encuesta } from '../../../calendario/attendance-poll'
import { Companero, Datos } from '../types'

// Estado y acciones de las sesiones del equipo: carga, asistencia y comentarios.
export function useTeamSessions(teamId?: string) {
  const [datos, setDatos] = useState<Datos | null>(null)
  const [companeros, setCompaneros] = useState<Companero[]>([])
  const [error, setError] = useState('')
  const [mensaje, setMensaje] = useState('')
  const [comentando, setComentando] = useState(false)
  const [destino, setDestino] = useState<'equipo' | 'persona'>('equipo')
  const [persona, setPersona] = useState('')
  const [texto, setTexto] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [encuesta, setEncuesta] = useState<Encuesta | null>(null)

  async function cargar() {
    if (!supabase) return
    const { data, error: fallo } = await supabase.rpc('my_training_sessions', { p_team: teamId ?? null })
    if (fallo) return setError(fallo.message)
    setDatos(data as Datos)
  }

  useEffect(() => {
    void cargar()
  }, [teamId])

  async function cargarEncuesta(evento: string) {
    if (!supabase) return
    const { data } = await supabase.rpc('calendar_event_poll', { p_event: evento })
    if (data) setEncuesta(data as Encuesta)
  }

  useEffect(() => {
    if (datos?.proximo) void cargarEncuesta(datos.proximo.id)
  }, [datos?.proximo?.id])

  // Los compañeros solo hacen falta para dirigir un comentario a una persona.
  useEffect(() => {
    void (async () => {
      if (!supabase || !datos?.ultimo?.puedo_comentar || companeros.length > 0) return
      const { data } = await supabase.rpc('team_players_health', { p_team: datos.ultimo.team_id })
      const filas = (data ?? []) as Array<{ athlete_id: string; name: string }>
      setCompaneros(filas.map((f) => ({ user_id: f.athlete_id, nombre: f.name })))
    })()
  }, [datos])

  async function responder(evento: string, valor: string) {
    if (!supabase) return
    const { error: fallo } = await supabase.rpc('calendar_set_attendance', { p_source: 'team', p_event_id: evento, p_response: valor })
    if (fallo) return setError(fallo.message)
    setDatos((actual) => (actual?.proximo ? { ...actual, proximo: { ...actual.proximo, mi_respuesta: valor } } : actual))
    await cargarEncuesta(evento)
  }

  async function comentar() {
    if (!supabase || !datos?.ultimo) return
    if (!texto.trim()) return setError('Escribe el comentario.')
    if (destino === 'persona' && !persona) return setError('Elige a la persona.')
    setEnviando(true)
    setError('')
    const { error: fallo } = await supabase.rpc('calendar_save_event_comment', {
      p_event: datos.ultimo.id,
      p_fecha: datos.ultimo.fecha,
      p_body: texto,
      p_target: destino === 'persona' ? persona : null,
    })
    setEnviando(false)
    if (fallo) return setError(fallo.message)
    setTexto('')
    setPersona('')
    setComentando(false)
    setMensaje('Comentario enviado.')
    await cargar()
  }

  return {
    datos,
    companeros,
    error,
    mensaje,
    comentando,
    setComentando,
    destino,
    setDestino,
    persona,
    setPersona,
    texto,
    setTexto,
    enviando,
    encuesta,
    responder,
    comentar,
  }
}

export type TeamSessionsVm = ReturnType<typeof useTeamSessions>
