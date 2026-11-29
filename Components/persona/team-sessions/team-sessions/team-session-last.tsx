'use client'

import { MessageSquare, Send } from 'lucide-react'
import { Badge, Button, Segment, inputClass, textareaClass, FieldLabel } from '../../../mi-equipo/ui'
import { cuando } from '../utils'
import type { TeamSessionsVm } from './use-team-sessions'

// Tarjeta del último entrenamiento: comentarios del entrenador y formulario para responder.
export function TeamSessionLast({ vm }: { vm: TeamSessionsVm }) {
  const ultimo = vm.datos?.ultimo
  if (!ultimo) return null
  return (
    <div className="grid gap-3 rounded-[12px] border border-[var(--ax-line)] bg-[var(--ax-surface-sunken)] p-4">
      <p className="text-[11px] font-bold uppercase tracking-[.12em] text-[var(--ax-muted)]">Último entrenamiento</p>
      <div>
        <p className="text-base font-semibold text-[var(--ax-text)]">{ultimo.title}</p>
        <p className="text-xs text-[var(--ax-muted)]">{cuando(ultimo.inicia)}</p>
      </div>

      {ultimo.comentarios.length === 0 && !ultimo.puedo_comentar && <p className="text-sm text-[var(--ax-muted)]">Tu entrenador no dejó comentarios.</p>}

      {ultimo.comentarios.map((c) => (
        <div key={c.id} className={`grid gap-2 rounded-[10px] border p-3 ${c.para_mi ? 'border-[var(--ax-accent-line)]' : 'border-[var(--ax-line)]'} bg-[var(--ax-surface)]`}>
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={c.para_mi ? 'success' : 'neutral'}>{c.para_mi ? 'Para ti' : c.para_equipo ? 'Para el equipo' : `Para ${c.destinatario}`}</Badge>
            <span className="flex-1" />
            <span className="text-[11px] text-[var(--ax-muted)]">{c.autor}</span>
          </div>
          <p className="text-sm text-[var(--ax-text-secondary)]">{c.cuerpo}</p>
        </div>
      ))}

      {ultimo.puedo_comentar && (
        <div className="grid gap-3">
          <Button variant="secondary" onClick={() => vm.setComentando((v) => !v)}>
            <MessageSquare size={14} /> {vm.comentando ? 'Cerrar' : 'Agregar comentario'}
          </Button>
          {vm.comentando && (
            <div className="grid gap-3 rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface)] p-3">
              <p className="text-xs font-semibold text-[var(--ax-text-secondary)]">¿Para quién es?</p>
              <div className="flex flex-wrap gap-2">
                <Segment active={vm.destino === 'equipo'} label="Todo el equipo" onClick={() => vm.setDestino('equipo')} />
                <Segment active={vm.destino === 'persona'} label="Una persona" onClick={() => vm.setDestino('persona')} />
              </div>
              {vm.destino === 'persona' && (
                <label className="block">
                  <FieldLabel>Jugador</FieldLabel>
                  <select className={inputClass} value={vm.persona} onChange={(e) => vm.setPersona(e.target.value)}>
                    <option value="">Elige a la persona</option>
                    {vm.companeros.map((c) => (
                      <option key={c.user_id} value={c.user_id}>
                        {c.nombre}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              <label className="block">
                <FieldLabel>Comentario</FieldLabel>
                <textarea className={textareaClass} rows={3} value={vm.texto} placeholder="¿Qué hizo bien? ¿Qué puede mejorar?" onChange={(e) => vm.setTexto(e.target.value)} />
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-xs text-[var(--ax-muted)]">{vm.destino === 'persona' ? 'Solo lo ve quien elijas.' : 'Lo ve todo el equipo.'}</p>
                <span className="flex-1" />
                <Button variant="primary" disabled={vm.enviando} onClick={() => void vm.comentar()}>
                  <Send size={14} /> {vm.enviando ? 'Enviando…' : 'Enviar comentario'}
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
