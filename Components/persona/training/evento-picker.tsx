'use client'

import { Search, X } from 'lucide-react'
import { FieldLabel, Segment, inputClass } from '../../mi-equipo/ui'
import { fechaEvento } from './format'
import type { useTrainingPanel } from './use-training-panel'

type Vista = ReturnType<typeof useTrainingPanel>

// Enlace de la sesión con un evento del calendario: uno existente (con búsqueda) o uno nuevo.
export function EventoPicker({ vm }: { vm: Vista }) {
  const {
    form,
    setForm,
    elegido,
    modoEvento,
    setModoEvento,
    nuevoEvento,
    setNuevoEvento,
    buscaEvento,
    setBuscaEvento,
    filtroEvento,
    setFiltroEvento,
    eventosFiltrados,
    eventos,
    totalEventos,
    hayMasEventos,
  } = vm

  if (elegido) {
    return (
      <div className="block">
        <FieldLabel>Enlazar a un evento del calendario</FieldLabel>
        <div className="mt-1.5 flex flex-wrap items-center gap-2 rounded-[10px] border border-[var(--ax-accent-line)] bg-[var(--ax-accent-soft)] px-3 py-2.5">
          <span className="min-w-0 flex-1 truncate text-sm font-semibold text-[var(--ax-text)]">
            {elegido.tipo === 'match' ? 'Partido' : 'Entrenamiento'} · {elegido.titulo}
          </span>
          <span className="text-xs text-[var(--ax-muted)]">{fechaEvento(elegido.inicia)}</span>
          <button
            type="button"
            aria-label="Quitar el enlace"
            onClick={() => setForm({ ...form, evento: '' })}
            className="cursor-pointer rounded-[8px] p-1 text-[var(--ax-muted)] hover:text-[var(--ax-text)]"
          >
            <X size={14} aria-hidden="true" />
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="block">
      <FieldLabel>Enlazar a un evento del calendario</FieldLabel>
      <div className="mt-1.5 grid gap-2">
        <div className="flex flex-wrap gap-2">
          <Segment active={modoEvento === 'buscar'} label="Buscar uno existente" onClick={() => setModoEvento('buscar')} />
          <Segment active={modoEvento === 'nuevo'} label="Crear evento nuevo" onClick={() => setModoEvento('nuevo')} />
        </div>

        {modoEvento === 'nuevo' ? (
          <div className="grid gap-3 rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface-sunken)] p-3">
            <p className="text-xs text-[var(--ax-muted)]">Se crea la actividad en el calendario del equipo con el título de la sesión, y la sesión queda enlazada.</p>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <FieldLabel>Tipo de actividad</FieldLabel>
                <select className={inputClass} value={nuevoEvento.tipo} onChange={(e) => setNuevoEvento({ ...nuevoEvento, tipo: e.target.value })}>
                  <option value="training">Entrenamiento</option>
                  <option value="match">Partido</option>
                  <option value="meeting">Reunión</option>
                  <option value="other">Otra actividad</option>
                </select>
              </label>
              <label className="block">
                <FieldLabel>Fecha</FieldLabel>
                <input type="date" className={inputClass} value={nuevoEvento.fecha} onChange={(e) => setNuevoEvento({ ...nuevoEvento, fecha: e.target.value })} />
              </label>
              <label className="block">
                <FieldLabel>Hora de inicio</FieldLabel>
                <input type="time" className={inputClass} value={nuevoEvento.inicio} onChange={(e) => setNuevoEvento({ ...nuevoEvento, inicio: e.target.value })} />
              </label>
              <label className="block">
                <FieldLabel>Hora de fin</FieldLabel>
                <input type="time" className={inputClass} value={nuevoEvento.fin} onChange={(e) => setNuevoEvento({ ...nuevoEvento, fin: e.target.value })} />
              </label>
              <label className="block">
                <FieldLabel>Lugar (opcional)</FieldLabel>
                <input className={inputClass} value={nuevoEvento.lugar} placeholder="Cancha 1, gimnasio…" onChange={(e) => setNuevoEvento({ ...nuevoEvento, lugar: e.target.value })} />
              </label>
              <label className="block">
                <FieldLabel>Repetir</FieldLabel>
                <select className={inputClass} value={nuevoEvento.repetir} onChange={(e) => setNuevoEvento({ ...nuevoEvento, repetir: e.target.value })}>
                  <option value="none">No se repite</option>
                  <option value="weekly">Cada semana</option>
                  <option value="monthly">Cada mes</option>
                </select>
              </label>
              {nuevoEvento.repetir !== 'none' && (
                <label className="block">
                  <FieldLabel>Repetir hasta</FieldLabel>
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
                        <span className="block text-xs text-[var(--ax-muted)]">
                          {ev.tipo === 'match' ? 'Partido' : 'Entrenamiento'} · {fechaEvento(ev.inicia)}
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <p className="text-xs text-[var(--ax-muted)]">
              {hayMasEventos
                ? `Se muestran ${eventos.length} de ${totalEventos}. Escribe el nombre para encontrar el que buscas.`
                : `${totalEventos} evento${totalEventos === 1 ? '' : 's'}${buscaEvento.trim() ? ' coinciden' : ' próximos'}.`}{' '}
              Si no enlazas ninguno, pon la fecha a mano.
            </p>
          </>
        )}
      </div>
    </div>
  )
}
