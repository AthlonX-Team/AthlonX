'use client'

import { Dumbbell, GripVertical, Info, Pencil, Plus, Trash2, X } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { GRUPO_LABEL, imagenEjercicio, type Ejercicio, type Limites, type LineaRutina, type Rutina } from '../../lib/exercises'
import { Badge, Button, Card, CardHeader, EmptyState, Notice, Segment, inputClass, FieldLabel } from '../mi-equipo/ui'
import { SelectorEjercicios } from './exercise-picker'

type Borrador = LineaRutina & { clave: string }

const UNIDADES: Array<'kg' | 'lb'> = ['kg', 'lb']

function nuevaLinea(e: Ejercicio, propio: boolean): Borrador {
  return {
    clave: crypto.randomUUID(),
    slug: propio ? null : (e.slug ?? null),
    ejercicio_id: propio ? (e.id ?? null) : null,
    nombre: e.nombre,
    grupo: e.grupo,
    equipo: e.equipo,
    imagenes: e.imagenes ?? [],
    series: 4,
    repeticiones: '10',
    peso: null,
    unidad: 'kg',
    descanso_seg: 60,
  }
}

function resumen(r: Rutina) {
  const grupos = Array.from(new Set(r.ejercicios.map((e) => GRUPO_LABEL[e.grupo] ?? e.grupo)))
  return { cantidad: r.ejercicios.length, grupos }
}

export function GymRoutines({ unidadPorDefecto = 'kg' }: { unidadPorDefecto?: 'kg' | 'lb' }) {
  const [rutinas, setRutinas] = useState<Rutina[]>([])
  const [limites, setLimites] = useState<Limites | null>(null)
  const [catalogo, setCatalogo] = useState<Ejercicio[]>([])
  const [propios, setPropios] = useState<Ejercicio[]>([])
  const [usados, setUsados] = useState(0)
  const [armando, setArmando] = useState(false)
  const [editando, setEditando] = useState<string | null>(null)
  const [nombre, setNombre] = useState('')
  const [lineas, setLineas] = useState<Borrador[]>([])
  const [eligiendo, setEligiendo] = useState(false)
  const [confirmar, setConfirmar] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [mensaje, setMensaje] = useState('')
  const [guardando, setGuardando] = useState(false)

  async function cargar() {
    if (!supabase) return
    const [r, e] = await Promise.all([
      supabase.rpc('my_routines'),
      supabase.rpc('my_exercises'),
    ])
    if (r.error) return setError(r.error.message)
    if (e.error) return setError(e.error.message)
    const datosR = r.data as { limites: Limites; rutinas: Rutina[] }
    const datosE = e.data as { catalogo: Ejercicio[]; propios: Ejercicio[]; propios_usados: number; limites: Limites }
    setRutinas(datosR.rutinas)
    setLimites(datosR.limites)
    setCatalogo(datosE.catalogo)
    setPropios(datosE.propios)
    setUsados(datosE.propios_usados)
  }

  useEffect(() => { void cargar() }, [])

  function cerrar() {
    setArmando(false)
    setEditando(null)
    setNombre('')
    setLineas([])
    setEligiendo(false)
    setError('')
  }

  function abrirNueva() {
    cerrar()
    setArmando(true)
    setEligiendo(true)
  }

  function abrirEdicion(r: Rutina) {
    setArmando(true)
    setEditando(r.id)
    setNombre(r.nombre)
    setLineas(r.ejercicios.map((e) => ({ ...e, clave: crypto.randomUUID() })))
    setEligiendo(false)
    setError('')
    setMensaje('')
  }

  function cambiar(clave: string, patch: Partial<Borrador>) {
    setLineas((actual) => actual.map((l) => (l.clave === clave ? { ...l, ...patch } : l)))
  }

  function mover(clave: string, paso: number) {
    setLineas((actual) => {
      const i = actual.findIndex((l) => l.clave === clave)
      const j = i + paso
      if (i < 0 || j < 0 || j >= actual.length) return actual
      const copia = [...actual]
      const [x] = copia.splice(i, 1)
      copia.splice(j, 0, x)
      return copia
    })
  }

  async function crearEjercicio(datos: { nombre: string; grupo: string; equipo: string }) {
    if (!supabase) throw new Error('La conexión no está disponible.')
    const { error: fallo } = await supabase.rpc('save_athlete_exercise', {
      p_nombre: datos.nombre, p_grupo: datos.grupo, p_equipo: datos.equipo || null,
    })
    if (fallo) throw new Error(fallo.message)
    await cargar()
  }

  async function guardar() {
    if (!supabase) return
    if (!nombre.trim()) return setError('Ponle un nombre a la rutina.')
    if (lineas.length === 0) return setError('Agrega al menos un ejercicio.')
    setGuardando(true)
    setError('')
    const payload = lineas.map((l) => ({
      slug: l.slug, ejercicio_id: l.ejercicio_id,
      series: l.series, repeticiones: l.repeticiones,
      peso: l.peso, unidad: l.unidad, descanso_seg: l.descanso_seg,
    }))
    const { error: fallo } = await supabase.rpc('save_athlete_routine', {
      p_nombre: nombre, p_ejercicios: payload, p_rutina: editando,
    })
    setGuardando(false)
    if (fallo) return setError(fallo.message)
    setMensaje(editando ? 'Rutina actualizada.' : 'Rutina creada.')
    cerrar()
    await cargar()
  }

  async function eliminar(id: string) {
    if (!supabase) return
    const { error: fallo } = await supabase.from('athlete_routines').delete().eq('id', id)
    if (fallo) return setError(fallo.message)
    setConfirmar(null)
    setMensaje('Rutina eliminada.')
    await cargar()
  }

  const sinCupo = Boolean(limites && !limites.pro && rutinas.length >= limites.rutinas && !editando)
  const topeLineas = limites ? limites.por_rutina : 8

  return (
    <div className="grid gap-4">
      {error && <Notice tone="danger" icon={Info}>{error}</Notice>}
      {mensaje && <Notice tone="success" icon={Info}>{mensaje}</Notice>}

      <Card>
        <CardHeader
          id="mis-rutinas"
          title="Mis rutinas"
          subtitle="Las creas tú. AthlonX no las verifica."
          actions={
            <div className="flex flex-wrap items-center gap-2">
              {limites && <Badge tone="success">{rutinas.length} de {limites.pro ? '∞' : limites.rutinas}{limites.pro ? '' : ' · Free'}</Badge>}
              <Button variant="primary" onClick={() => (armando ? cerrar() : abrirNueva())}>
                {armando ? 'Cerrar' : <><Plus size={14} /> Nueva rutina</>}
              </Button>
            </div>
          }
        />

        {armando && (
          <div className="mt-5 grid gap-4">
            {sinCupo && (
              <Notice tone="neutral" icon={Info}>
                Llegaste al límite de {limites?.rutinas} rutinas del plan Free. <Link href="/planes#personas" className="font-semibold text-[var(--ax-accent-text)] underline-offset-4 hover:underline">Mejora tu plan</Link>.
              </Notice>
            )}
            <label className="block max-w-xl">
              <FieldLabel>Nombre de la rutina *</FieldLabel>
              <input className={inputClass} value={nombre} placeholder="Ej. Empuje · Pecho y hombro" onChange={(e) => setNombre(e.target.value)} />
            </label>

            <div className="flex flex-wrap items-center gap-3">
              <p className="text-sm font-semibold text-[var(--ax-text)]">Ejercicios de la rutina</p>
              <Badge tone={lineas.length >= topeLineas ? 'warning' : 'success'}>{lineas.length} de {limites?.pro ? '∞' : topeLineas}</Badge>
              <span className="flex-1" />
              <Button variant="secondary" onClick={() => setEligiendo((v) => !v)}>
                {eligiendo ? 'Cerrar catálogo' : <><Plus size={14} /> Agregar ejercicio</>}
              </Button>
            </div>

            {eligiendo && (
              <div className="rounded-[14px] border border-[var(--ax-line)] bg-[var(--ax-surface-sunken)] p-4">
                <SelectorEjercicios
                  catalogo={catalogo}
                  propios={propios}
                  limites={limites}
                  usados={usados}
                  onCrear={crearEjercicio}
                  onElegir={(e, propio) => {
                    if (lineas.length >= topeLineas) return setError(`Una rutina admite hasta ${topeLineas} ejercicios en tu plan.`)
                    setLineas((actual) => [...actual, nuevaLinea(e, propio)])
                    setError('')
                  }}
                />
              </div>
            )}

            {lineas.length === 0 ? (
              <EmptyState icon={Dumbbell} title="Sin ejercicios" description="Agrega ejercicios del catálogo o los tuyos." />
            ) : (
              <ul className="grid gap-2.5">
                {lineas.map((l, i) => {
                  const imagen = imagenEjercicio(l.imagenes?.[0])
                  return (
                    <li key={l.clave} className="grid gap-3 rounded-[12px] border border-[var(--ax-line)] bg-[var(--ax-surface-raised)] p-3 lg:flex lg:items-center">
                      <div className="flex min-w-0 flex-1 items-center gap-3">
                        <div className="flex flex-col">
                          <button type="button" aria-label="Subir" onClick={() => mover(l.clave, -1)} className="cursor-pointer text-[var(--ax-muted)] hover:text-[var(--ax-text)]">▲</button>
                          <button type="button" aria-label="Bajar" onClick={() => mover(l.clave, 1)} className="cursor-pointer text-[var(--ax-muted)] hover:text-[var(--ax-text)]">▼</button>
                        </div>
                        <span className="h-11 w-11 shrink-0 overflow-hidden rounded-[8px] border border-[var(--ax-line)] bg-[var(--ax-surface-sunken)]">
                          {imagen
                            ? <img src={imagen} alt="" className="h-full w-full object-cover" loading="lazy" />
                            : <span className="flex h-full w-full items-center justify-center text-[var(--ax-muted)]"><GripVertical size={14} aria-hidden="true" /></span>}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-[var(--ax-text)]">{i + 1}. {l.nombre}</p>
                          <p className="text-xs text-[var(--ax-muted)]">{GRUPO_LABEL[l.grupo] ?? l.grupo}{l.equipo ? ` · ${l.equipo}` : ''}</p>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-end gap-2">
                        <label className="block w-[72px]"><FieldLabel>Series</FieldLabel>
                          <input className={inputClass} type="number" min={1} max={20} value={l.series ?? ''} onChange={(e) => cambiar(l.clave, { series: e.target.value === '' ? null : Number(e.target.value) })} /></label>
                        <label className="block w-[84px]"><FieldLabel>Reps</FieldLabel>
                          <input className={inputClass} value={l.repeticiones ?? ''} placeholder="10" onChange={(e) => cambiar(l.clave, { repeticiones: e.target.value })} /></label>
                        <label className="block w-[90px]"><FieldLabel>Peso</FieldLabel>
                          <input className={inputClass} type="number" min={0} value={l.peso ?? ''} onChange={(e) => cambiar(l.clave, { peso: e.target.value === '' ? null : Number(e.target.value) })} /></label>
                        <div className="flex gap-1 pb-0.5">
                          {UNIDADES.map((u) => <Segment key={u} active={(l.unidad ?? unidadPorDefecto) === u} label={u} onClick={() => cambiar(l.clave, { unidad: u })} />)}
                        </div>
                        <label className="block w-[96px]"><FieldLabel>Descanso (s)</FieldLabel>
                          <input className={inputClass} type="number" min={0} max={900} value={l.descanso_seg ?? ''} onChange={(e) => cambiar(l.clave, { descanso_seg: e.target.value === '' ? null : Number(e.target.value) })} /></label>
                        <button type="button" aria-label={`Quitar ${l.nombre}`} onClick={() => setLineas((a) => a.filter((x) => x.clave !== l.clave))} className="mb-0.5 shrink-0 cursor-pointer rounded-[8px] border border-[var(--ax-line)] p-2.5 text-[var(--ax-muted)] hover:border-[var(--ax-danger-line)] hover:text-[var(--ax-danger-text)]">
                          <X size={14} aria-hidden="true" />
                        </button>
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}

            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={cerrar}>Cancelar</Button>
              <Button variant="primary" disabled={guardando || sinCupo} onClick={() => void guardar()}>{guardando ? 'Guardando…' : editando ? 'Guardar cambios' : 'Crear rutina'}</Button>
            </div>
          </div>
        )}

        {!armando && (rutinas.length === 0 ? (
          <div className="mt-5"><EmptyState icon={Dumbbell} title="Sin rutinas todavía" description="Crea tu primera rutina de gimnasio con los ejercicios que uses." /></div>
        ) : (
          <ul className="mt-5 grid gap-3">
            {rutinas.map((r) => {
              const info = resumen(r)
              return (
                <li key={r.id} className="rounded-[12px] border border-[var(--ax-line)] bg-[var(--ax-surface-raised)] p-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-base font-semibold text-[var(--ax-text)]">{r.nombre}</p>
                      <p className="text-xs text-[var(--ax-muted)]">{info.cantidad} ejercicio{info.cantidad === 1 ? '' : 's'} · actualizada el {new Date(r.actualizada).toLocaleDateString('es-PA', { day: 'numeric', month: 'short' })}</p>
                    </div>
                    <Button variant="secondary" onClick={() => abrirEdicion(r)}><Pencil size={14} /> Editar</Button>
                    <Button variant="secondary" onClick={() => setConfirmar(confirmar === r.id ? null : r.id)}><Trash2 size={14} /> Eliminar</Button>
                  </div>

                  {info.grupos.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {info.grupos.map((g) => <Badge key={g} tone="neutral">{g}</Badge>)}
                    </div>
                  )}

                  <ul className="mt-3 grid gap-2">
                    {r.ejercicios.map((e) => {
                      const imagen = imagenEjercicio(e.imagenes?.[0])
                      const detalle = [
                        e.series && e.repeticiones ? `${e.series} × ${e.repeticiones}` : null,
                        e.peso ? `${e.peso} ${e.unidad ?? 'kg'}` : null,
                        e.descanso_seg ? `${e.descanso_seg} s` : null,
                      ].filter(Boolean).join(' · ')
                      return (
                        <li key={`${r.id}-${e.posicion ?? e.nombre}`} className="flex items-center gap-3 rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface-sunken)] px-3 py-2">
                          <span className="h-9 w-9 shrink-0 overflow-hidden rounded-[8px] border border-[var(--ax-line)] bg-[var(--ax-surface-raised)]">
                            {imagen && <img src={imagen} alt="" loading="lazy" className="h-full w-full object-cover" />}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-semibold text-[var(--ax-text)]">{e.nombre}</span>
                            <span className="block text-xs text-[var(--ax-muted)]">{detalle || 'Sin detalle'}</span>
                          </span>
                        </li>
                      )
                    })}
                  </ul>

                  {confirmar === r.id && (
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface-sunken)] p-3">
                      <p className="text-sm text-[var(--ax-text-secondary)]">¿Eliminar «{r.nombre}»? No se puede deshacer.</p>
                      <div className="flex gap-2">
                        <Button variant="secondary" onClick={() => setConfirmar(null)}>Cancelar</Button>
                        <Button variant="danger" onClick={() => void eliminar(r.id)}>Eliminar</Button>
                      </div>
                    </div>
                  )}
                </li>
              )
            })}
          </ul>
        ))}

        {!armando && limites && !limites.pro && rutinas.length >= limites.rutinas && (
          <div className="mt-4">
            <Notice tone="neutral" icon={Info}>
              Llegaste al límite de {limites.rutinas} rutinas del plan Free. Con Atleta Pro las rutinas y los ejercicios son ilimitados. <Link href="/planes#personas" className="font-semibold text-[var(--ax-accent-text)] underline-offset-4 hover:underline">Mejora tu plan</Link>.
            </Notice>
          </div>
        )}
      </Card>
    </div>
  )
}
