'use client'

import { Dumbbell, Info, Plus, Search, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { GRUPO_LABEL, GRUPOS, imagenEjercicio, type Ejercicio, type Limites } from '../../lib/exercises'
import { Badge, Button, Card, CardHeader, EmptyState, Notice, Segment, inputClass, FieldLabel } from '../mi-equipo/ui'

// Tarjeta de un ejercicio del catálogo o propio.
export function TarjetaEjercicio({ ejercicio, propio, accion }: { ejercicio: Ejercicio; propio: boolean; accion?: () => void }) {
  const imagen = imagenEjercicio(ejercicio.imagenes?.[0])
  return (
    <div className="grid gap-2.5 rounded-[12px] border border-[var(--ax-line)] bg-[var(--ax-surface-raised)] p-3">
      <div className="relative aspect-[4/3] overflow-hidden rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface-sunken)]">
        {imagen
          ? <img src={imagen} alt={ejercicio.nombre} loading="lazy" className="h-full w-full object-cover" />
          : <span className="flex h-full w-full items-center justify-center text-[var(--ax-muted)]"><Dumbbell size={22} aria-hidden="true" /></span>}
      </div>
      <div className="grid gap-1">
        <p className="text-sm font-semibold text-[var(--ax-text)]">{ejercicio.nombre}</p>
        <p className="text-xs text-[var(--ax-muted)]">{GRUPO_LABEL[ejercicio.grupo] ?? ejercicio.grupo}{ejercicio.equipo ? ` · ${ejercicio.equipo}` : ''}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone={propio ? 'warning' : 'neutral'}>{propio ? 'Mío' : 'AthlonX'}</Badge>
        <span className="flex-1" />
        {accion && <Button variant="secondary" size="sm" onClick={accion}>Agregar</Button>}
      </div>
    </div>
  )
}

// Buscador con filtros por grupo. Sirve tanto para explorar como para elegir al armar una rutina.
export function SelectorEjercicios({ catalogo, propios, limites, usados, onElegir, onCrear }: {
  catalogo: Ejercicio[]
  propios: Ejercicio[]
  limites: Limites | null
  usados: number
  onElegir?: (e: Ejercicio, propio: boolean) => void
  onCrear: (datos: { nombre: string; grupo: string; equipo: string }) => Promise<void>
}) {
  const [origen, setOrigen] = useState<'catalogo' | 'propios'>('catalogo')
  const [busqueda, setBusqueda] = useState('')
  const [grupo, setGrupo] = useState<string>('todos')
  const [creando, setCreando] = useState(false)
  const [nuevo, setNuevo] = useState({ nombre: '', grupo: 'pecho', equipo: '' })
  const [error, setError] = useState('')
  const [guardando, setGuardando] = useState(false)

  const lista = origen === 'catalogo' ? catalogo : propios
  const filtrados = useMemo(() => {
    const texto = busqueda.trim().toLowerCase()
    return lista.filter((e) => {
      if (grupo !== 'todos' && e.grupo !== grupo) return false
      if (!texto) return true
      return e.nombre.toLowerCase().includes(texto) || (e.equipo ?? '').toLowerCase().includes(texto)
    })
  }, [lista, busqueda, grupo])

  async function crear() {
    if (!nuevo.nombre.trim()) return setError('Ponle un nombre al ejercicio.')
    setGuardando(true)
    setError('')
    try {
      await onCrear(nuevo)
      setNuevo({ nombre: '', grupo: 'pecho', equipo: '' })
      setCreando(false)
      setOrigen('propios')
    } catch (fallo) {
      setError(fallo instanceof Error ? fallo.message : 'No se pudo crear el ejercicio.')
    } finally {
      setGuardando(false)
    }
  }

  const sinCupo = Boolean(limites && !limites.pro && usados >= limites.propios)

  return (
    <div className="grid gap-4">
      {error && <Notice tone="danger" icon={Info}>{error}</Notice>}

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex flex-wrap gap-2 rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface-sunken)] p-1">
          <Segment active={origen === 'catalogo'} label="Catálogo AthlonX" onClick={() => setOrigen('catalogo')} />
          <Segment active={origen === 'propios'} label="Mis ejercicios" count={propios.length} onClick={() => setOrigen('propios')} />
        </div>
        <span className="flex-1" />
        {limites && <Badge tone="success">{usados} de {limites.pro ? '∞' : limites.propios} propios</Badge>}
        <Button variant="primary" onClick={() => setCreando((c) => !c)}>
          <Plus size={14} /> {creando ? 'Cerrar' : 'Crear ejercicio propio'}
        </Button>
      </div>

      {creando && (
        <div className="grid gap-3 rounded-[12px] border border-[var(--ax-line)] bg-[var(--ax-surface-sunken)] p-4">
          {sinCupo && <Notice tone="neutral" icon={Info}>Llegaste al límite de {limites?.propios} ejercicios propios del plan Free. Con Atleta Pro no hay límite.</Notice>}
          <div className="grid gap-3 sm:grid-cols-[1fr_180px_180px]">
            <label className="block">
              <FieldLabel>Nombre *</FieldLabel>
              <input className={inputClass} value={nuevo.nombre} placeholder="Ej. Sentadilla búlgara" onChange={(e) => setNuevo({ ...nuevo, nombre: e.target.value })} />
            </label>
            <label className="block">
              <FieldLabel>Grupo</FieldLabel>
              <select className={inputClass} value={nuevo.grupo} onChange={(e) => setNuevo({ ...nuevo, grupo: e.target.value })}>
                {GRUPOS.map((g) => <option key={g} value={g}>{GRUPO_LABEL[g]}</option>)}
              </select>
            </label>
            <label className="block">
              <FieldLabel>Equipo</FieldLabel>
              <input className={inputClass} value={nuevo.equipo} placeholder="Barra, mancuerna…" onChange={(e) => setNuevo({ ...nuevo, equipo: e.target.value })} />
            </label>
          </div>
          <p className="text-xs text-[var(--ax-muted)]">Aquí solo defines el movimiento. Las series y repeticiones van en la rutina.</p>
          <div className="flex justify-end">
            <Button variant="primary" disabled={guardando || sinCupo} onClick={() => void crear()}>{guardando ? 'Guardando…' : 'Guardar ejercicio'}</Button>
          </div>
        </div>
      )}

      <label className="relative block">
        <span className="sr-only">Buscar ejercicio</span>
        <Search size={16} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ax-muted)]" />
        <input className={`${inputClass} pl-9`} value={busqueda} placeholder="Buscar ejercicio…" onChange={(e) => setBusqueda(e.target.value)} />
        {busqueda && (
          <button type="button" aria-label="Limpiar" onClick={() => setBusqueda('')} className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-[var(--ax-muted)] hover:text-[var(--ax-text)]"><X size={14} /></button>
        )}
      </label>

      <div className="flex flex-wrap gap-2">
        <Segment active={grupo === 'todos'} label="Todos" onClick={() => setGrupo('todos')} />
        {GRUPOS.map((g) => <Segment key={g} active={grupo === g} label={GRUPO_LABEL[g]} onClick={() => setGrupo(g)} />)}
      </div>

      {filtrados.length === 0 ? (
        <EmptyState icon={Dumbbell} title="Sin resultados" description={origen === 'propios' ? 'Todavía no has creado ejercicios propios.' : 'Prueba con otro nombre o cambia el filtro.'} />
      ) : (
        <>
          <p className="text-xs text-[var(--ax-muted)]">{filtrados.length} ejercicio{filtrados.length === 1 ? '' : 's'}</p>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtrados.map((e) => (
              <TarjetaEjercicio
                key={e.slug ?? e.id}
                ejercicio={e}
                propio={origen === 'propios'}
                accion={onElegir ? () => onElegir(e, origen === 'propios') : undefined}
              />
            ))}
          </div>
        </>
      )}
    </div>
  )
}

// Pestaña «Ejercicios»: explorar el catálogo sin armar rutina.
export function CatalogoEjercicios(props: Parameters<typeof SelectorEjercicios>[0]) {
  return (
    <Card>
      <CardHeader id="ejercicios" title="Ejercicios" subtitle="Elige del catálogo de AthlonX o crea el tuyo. Aquí solo defines el movimiento; las series van en la rutina." />
      <div className="mt-5"><SelectorEjercicios {...props} onElegir={undefined} /></div>
    </Card>
  )
}
