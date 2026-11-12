'use client'

import { CalendarDays, Info, MessageSquare, Send } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { Badge, Button, Card, CardHeader, EmptyState, Notice, Segment, inputClass, FieldLabel } from '../mi-equipo/ui'
import { AttendancePoll, type Encuesta } from '../calendario/attendance-poll'

type Comentario = {
  id: string
  cuerpo: string
  creado: string
  para_mi: boolean
  para_equipo: boolean
  destinatario: string
  autor: string
}

type Sesion = {
  id: string
  team_id: string
  equipo: string
  title: string
  location: string | null
  inicia: string
  termina: string
  fecha: string
  mi_respuesta: string | null
  puedo_comentar: boolean
  comentarios?: Comentario[]
}

type Datos = { proximo: Sesion | null; ultimo: (Sesion & { comentarios: Comentario[] }) | null }

type Companero = { user_id: string; nombre: string }

// Los mismos valores que acepta calendar_attendance: 'yes' y 'no' no existen ahí.
const RESPUESTAS: Array<{ valor: string; etiqueta: string }> = [
  { valor: 'voy', etiqueta: 'Voy' },
  { valor: 'tal_vez', etiqueta: 'Tal vez' },
  { valor: 'no_voy', etiqueta: 'No voy' },
]



function cuando(iso: string) {
  const fecha = new Date(iso)
  const hoy = new Date()
  const dias = Math.round((fecha.getTime() - hoy.setHours(0, 0, 0, 0)) / 86400000)
  const hora = fecha.toLocaleTimeString('es-PA', { hour: 'numeric', minute: '2-digit' })
  if (dias === 0) return `Hoy · ${hora}`
  if (dias === 1) return `Mañana · ${hora}`
  if (dias === -1) return `Ayer · ${hora}`
  return `${fecha.toLocaleDateString('es-PA', { weekday: 'short', day: 'numeric', month: 'short' })} · ${hora}`
}

export function TeamSessions({ teamId }: { teamId?: string }) {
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

  useEffect(() => { void cargar() }, [teamId])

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

  if (!datos) return null
  const { proximo, ultimo } = datos

  if (!proximo && !ultimo) {
    return (
      <Card>
        <CardHeader id="sesiones" title="Sesiones del equipo" subtitle="Las programa tu entrenador en el calendario." />
        <div className="mt-4">
          <EmptyState
            icon={CalendarDays}
            title="Sin entrenamientos"
            description="Cuando tu entrenador cree un entrenamiento en el calendario, aparecerá aquí."
          />
        </div>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader
        id="sesiones"
        title="Sesiones del equipo"
        subtitle={`${proximo?.equipo ?? ultimo?.equipo ?? ''} · las programa tu entrenador`}
        actions={<Link href="/calendario" className="text-[13px] font-bold text-[var(--ax-accent-text)] underline-offset-4 hover:underline">Ver calendario</Link>}
      />
      {error && <div className="mt-4"><Notice tone="danger" icon={Info}>{error}</Notice></div>}
      {mensaje && <div className="mt-4"><Notice tone="success" icon={Info}>{mensaje}</Notice></div>}

      <div className="mt-4 grid gap-4">
        {proximo && (
          <div className="grid gap-3 rounded-[12px] border border-[var(--ax-line)] bg-[var(--ax-surface-sunken)] p-4">
            <p className="text-[11px] font-bold uppercase tracking-[.12em] text-[var(--ax-accent-text)]">Próximo entrenamiento</p>
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="success">{cuando(proximo.inicia)}</Badge>
            </div>
            <div>
              <p className="text-base font-semibold text-[var(--ax-text)]">{proximo.title}</p>
              {proximo.location && <p className="text-xs text-[var(--ax-muted)]">{proximo.location}</p>}
            </div>
            <p className="text-xs font-semibold text-[var(--ax-text-secondary)]">¿Vas a asistir?</p>
            <div className="flex flex-wrap gap-2">
              {RESPUESTAS.map((r) => (
                <Segment key={r.valor} active={proximo.mi_respuesta === r.valor} label={r.etiqueta} onClick={() => void responder(proximo.id, r.valor)} />
              ))}
            </div>

            {/* Misma encuesta que en el calendario, para no tener dos versiones. */}
            {encuesta && encuesta.total > 0 && (
              <div className="mt-1 border-t border-[var(--ax-line)] pt-3">
                <AttendancePoll encuesta={encuesta} miRespuesta={proximo.mi_respuesta} compacto />
              </div>
            )}
          </div>
        )}

        {ultimo && (
          <div className="grid gap-3 rounded-[12px] border border-[var(--ax-line)] bg-[var(--ax-surface-sunken)] p-4">
            <p className="text-[11px] font-bold uppercase tracking-[.12em] text-[var(--ax-muted)]">Último entrenamiento</p>
            <div>
              <p className="text-base font-semibold text-[var(--ax-text)]">{ultimo.title}</p>
              <p className="text-xs text-[var(--ax-muted)]">{cuando(ultimo.inicia)}</p>
            </div>

            {ultimo.comentarios.length === 0 && !ultimo.puedo_comentar && (
              <p className="text-sm text-[var(--ax-muted)]">Tu entrenador no dejó comentarios.</p>
            )}

            {ultimo.comentarios.map((c) => (
              <div key={c.id} className={`grid gap-2 rounded-[10px] border p-3 ${c.para_mi ? 'border-[var(--ax-accent-line)]' : 'border-[var(--ax-line)]'} bg-[var(--ax-surface)]`}>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={c.para_mi ? 'success' : 'neutral'}>
                    {c.para_mi ? 'Para ti' : c.para_equipo ? 'Para el equipo' : `Para ${c.destinatario}`}
                  </Badge>
                  <span className="flex-1" />
                  <span className="text-[11px] text-[var(--ax-muted)]">{c.autor}</span>
                </div>
                <p className="text-sm text-[var(--ax-text-secondary)]">{c.cuerpo}</p>
              </div>
            ))}

            {ultimo.puedo_comentar && (
              <div className="grid gap-3">
                <Button variant="secondary" onClick={() => setComentando((v) => !v)}>
                  <MessageSquare size={14} /> {comentando ? 'Cerrar' : 'Agregar comentario'}
                </Button>
                {comentando && (
                  <div className="grid gap-3 rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface)] p-3">
                    <p className="text-xs font-semibold text-[var(--ax-text-secondary)]">¿Para quién es?</p>
                    <div className="flex flex-wrap gap-2">
                      <Segment active={destino === 'equipo'} label="Todo el equipo" onClick={() => setDestino('equipo')} />
                      <Segment active={destino === 'persona'} label="Una persona" onClick={() => setDestino('persona')} />
                    </div>
                    {destino === 'persona' && (
                      <label className="block">
                        <FieldLabel>Jugador</FieldLabel>
                        <select className={inputClass} value={persona} onChange={(e) => setPersona(e.target.value)}>
                          <option value="">Elige a la persona</option>
                          {companeros.map((c) => <option key={c.user_id} value={c.user_id}>{c.nombre}</option>)}
                        </select>
                      </label>
                    )}
                    <label className="block">
                      <FieldLabel>Comentario</FieldLabel>
                      <textarea className={inputClass} rows={3} value={texto} placeholder="¿Qué hizo bien? ¿Qué puede mejorar?" onChange={(e) => setTexto(e.target.value)} />
                    </label>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-xs text-[var(--ax-muted)]">{destino === 'persona' ? 'Solo lo ve quien elijas.' : 'Lo ve todo el equipo.'}</p>
                      <span className="flex-1" />
                      <Button variant="primary" disabled={enviando} onClick={() => void comentar()}>
                        <Send size={14} /> {enviando ? 'Enviando…' : 'Enviar comentario'}
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </Card>
  )
}
