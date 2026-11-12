'use client'

import { ChevronDown, ChevronUp, MessageSquare } from 'lucide-react'
import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { Badge, FieldLabel } from '../mi-equipo/ui'

// Comentarios del entrenador sobre una actividad, para verlos desde el calendario.
// Van plegados: en la mayoría de las actividades no hay ninguno y no deben estorbar.

type Comentario = {
  id: string
  cuerpo: string
  creado: string
  para_mi: boolean
  para_equipo: boolean
  destinatario: string
  autor: string
}

function cuando(iso: string) {
  return new Date(iso).toLocaleString('es-PA', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
}

// La fecha de la ocurrencia se guarda en hora de Panamá, así que se calcula así
// y no con la zona del navegador: desde otra zona no coincidiría y no se vería nada.
function fechaPanama(iso: string) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Panama', year: 'numeric', month: '2-digit', day: '2-digit',
  }).format(new Date(iso))
}

export function EventComments({ eventId, inicia }: { eventId: string; inicia: string }) {
  const fecha = fechaPanama(inicia)
  const [abierto, setAbierto] = useState(false)
  const [comentarios, setComentarios] = useState<Comentario[] | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let activo = true
    void (async () => {
      if (!supabase) return
      const { data, error: fallo } = await supabase.rpc('calendar_event_comments_list', { p_event: eventId, p_fecha: fecha })
      if (!activo) return
      if (fallo) { setError(fallo.message); setComentarios([]); return }
      const r = (data ?? {}) as { comentarios?: Comentario[] }
      setComentarios(r.comentarios ?? [])
    })()
    return () => { activo = false }
  }, [eventId, fecha])

  // Mientras carga, o si no hay ninguno, no se muestra nada: no hay por qué ocupar sitio.
  if (!comentarios || (comentarios.length === 0 && !error)) return null

  return (
    <div className="mt-5">
      <button
        type="button"
        aria-expanded={abierto}
        onClick={() => setAbierto((v) => !v)}
        className="flex w-full cursor-pointer items-center gap-2 text-left"
      >
        <MessageSquare size={15} aria-hidden="true" className="shrink-0 text-[var(--ax-muted)]" />
        <FieldLabel>Comentarios del entrenador</FieldLabel>
        <Badge tone="neutral">{comentarios.length}</Badge>
        <span className="flex-1" />
        {abierto
          ? <ChevronUp size={16} aria-hidden="true" className="shrink-0 text-[var(--ax-muted)]" />
          : <ChevronDown size={16} aria-hidden="true" className="shrink-0 text-[var(--ax-muted)]" />}
      </button>

      <div
        inert={!abierto}
        aria-hidden={!abierto}
        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none ${abierto ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}
      >
        <div className="min-h-0 overflow-hidden">
          {error && <p className="mt-2 text-sm text-[var(--ax-muted)]">{error}</p>}
          <ul className="mt-3 grid gap-2">
            {comentarios.map((c) => (
              <li key={c.id} className={`grid gap-2 rounded-[10px] border p-3 ${c.para_mi ? 'border-[var(--ax-accent-line)]' : 'border-[var(--ax-line)]'} bg-[var(--ax-surface-sunken)]`}>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={c.para_mi ? 'success' : 'neutral'}>
                    {c.para_mi ? 'Para ti' : c.para_equipo ? 'Para el equipo' : `Para ${c.destinatario}`}
                  </Badge>
                  <span className="flex-1" />
                  <span className="text-[11px] text-[var(--ax-muted)]">{c.autor} · {cuando(c.creado)}</span>
                </div>
                <p className="text-sm text-[var(--ax-text-secondary)]">{c.cuerpo}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
