'use client'

import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'

// Asistencia a un evento del equipo, al estilo de una encuesta de WhatsApp:
// barra por opción, conteo y, al pedirlo, quiénes eligieron cada una.
// Se usa en el calendario y en el panel de sesiones de Entrenamiento.

export type PersonaVoto = { user_id: string; nombre: string; foto: string | null }
export type OpcionEncuesta = { valor: string; etiqueta: string; cantidad: number; porcentaje: number; personas: PersonaVoto[] }
export type Encuesta = { total: number; plantilla: number; sin_responder: number; opciones: OpcionEncuesta[] }

export function AttendancePoll({ encuesta, miRespuesta, compacto = false }: { encuesta: Encuesta | null; miRespuesta?: string | null; compacto?: boolean }) {
  const [verVotos, setVerVotos] = useState(false)
  if (!encuesta) return null

  if (encuesta.total === 0) {
    return <p className={compacto ? 'text-xs text-[var(--ax-muted)]' : 'text-sm text-[var(--ax-muted)]'}>Todavía nadie ha respondido.</p>
  }

  return (
    <div className="grid gap-3">
      {encuesta.opciones.map((o) => (
        <div key={o.valor} className="grid gap-1.5">
          <div className="flex items-center gap-2">
            <span className={`h-4 w-4 shrink-0 rounded-full border ${miRespuesta === o.valor ? 'border-[var(--ax-accent)] bg-[var(--ax-accent)]' : 'border-[var(--ax-line-strong)]'}`} />
            <span className="min-w-0 flex-1 text-sm text-[var(--ax-text)]">{o.etiqueta}</span>
            <span className="text-sm font-semibold tabular-nums text-[var(--ax-text)]">{o.cantidad}</span>
          </div>
          <span className="ml-6 block h-1.5 overflow-hidden rounded-full bg-[var(--ax-surface-sunken)]">
            <span className="block h-full rounded-full bg-[var(--ax-accent)] transition-[width] duration-300 ease-out motion-reduce:transition-none" style={{ width: `${o.porcentaje}%` }} />
          </span>
          {verVotos && o.personas.length > 0 && (
            <ul className="ml-6 grid gap-1.5 pt-1">
              {o.personas.map((p) => (
                <li key={p.user_id} className="flex items-center gap-2">
                  <span className={'flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[var(--ax-line)] bg-[var(--ax-surface)] ' +
                    'text-[10px] font-bold text-[var(--ax-muted)]'}>
                    {p.foto ? <img src={p.foto} alt="" loading="lazy" className="h-full w-full object-cover" /> : p.nombre.slice(0, 2).toUpperCase()}
                  </span>
                  <span className="min-w-0 truncate text-sm text-[var(--ax-text-secondary)]">{p.nombre}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      ))}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-[var(--ax-muted)]">
          {encuesta.total} de {encuesta.plantilla} respondieron
          {encuesta.sin_responder > 0 ? ` · faltan ${encuesta.sin_responder}` : ''}
        </span>
        <span className="flex-1" />
        <button type="button" onClick={() => setVerVotos((v) => !v)} className="cursor-pointer text-[13px] font-bold text-[var(--ax-accent-text)] underline-offset-4 hover:underline">
          {verVotos ? 'Ocultar votos' : 'Ver votos'}
        </button>
      </div>
    </div>
  )
}

// Carga la encuesta de un evento por su id. `refresco` fuerza una recarga tras votar.
export function useEncuesta(eventId: string | null, refresco = 0) {
  const [encuesta, setEncuesta] = useState<Encuesta | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let activo = true
    void (async () => {
      if (!supabase || !eventId) {
        setEncuesta(null)
        return
      }
      const { data, error: fallo } = await supabase.rpc('calendar_event_poll', { p_event: eventId })
      if (!activo) return
      if (fallo) {
        setError(fallo.message)
        setEncuesta(null)
        return
      }
      setError(null)
      setEncuesta(data as Encuesta)
    })()
    return () => {
      activo = false
    }
  }, [eventId, refresco])

  return { encuesta, error }
}
