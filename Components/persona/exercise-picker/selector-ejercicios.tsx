'use client'

import { Dumbbell, Plus, Search, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { GRUPO_LABEL, GRUPOS, Ejercicio, Limites } from '../../../lib/exercises'
import { Badge, Button, EmptyState, Segment, inputClass } from '../../mi-equipo/ui'
import { EditarEjercicio } from './editar-ejercicio'
import { FormularioEjercicio } from './formulario-ejercicio'
import { Paginador } from './paginador'
import { TarjetaEjercicio } from './tarjeta-ejercicio'

// Por defecto 12 por página (4 x 3 en pantalla ancha, 3 x 4 en media). Quien lo usa puede pedir otra cantidad.
const POR_PAGINA = 12

export function SelectorEjercicios({
  catalogo,
  propios,
  limites,
  usados,
  onElegir,
  onCrear,
  porPagina = POR_PAGINA,
  onActualizado,
}: {
  catalogo: Ejercicio[]
  propios: Ejercicio[]
  limites: Limites | null
  usados: number
  onElegir?: (e: Ejercicio, propio: boolean) => void
  onCrear: (datos: { nombre: string; grupo: string; equipo: string }) => Promise<void>
  porPagina?: number
  // Si se pasa, los ejercicios propios se pueden editar y se avisa al guardar para recargar la lista.
  onActualizado?: () => Promise<void> | void
}) {
  const [origen, setOrigen] = useState<'catalogo' | 'propios'>('catalogo')
  const [busqueda, setBusqueda] = useState('')
  const [grupo, setGrupo] = useState<string>('todos')
  const [creando, setCreando] = useState(false)
  const [pagina, setPagina] = useState(1)
  const [editando, setEditando] = useState<Ejercicio | null>(null)

  const lista = origen === 'catalogo' ? catalogo : propios
  const filtrados = useMemo(() => {
    const texto = busqueda.trim().toLowerCase()
    return lista.filter((e) => {
      if (grupo !== 'todos' && e.grupo !== grupo) return false
      if (!texto) return true
      return e.nombre.toLowerCase().includes(texto) || (e.equipo ?? '').toLowerCase().includes(texto)
    })
  }, [lista, busqueda, grupo])

  // Cualquier cambio de origen, búsqueda o grupo vuelve a la primera página.
  function cambiarOrigen(valor: 'catalogo' | 'propios') {
    setOrigen(valor)
    setPagina(1)
  }

  function cambiarBusqueda(valor: string) {
    setBusqueda(valor)
    setPagina(1)
  }

  function cambiarGrupo(valor: string) {
    setGrupo(valor)
    setPagina(1)
  }

  const totalPaginas = Math.max(1, Math.ceil(filtrados.length / porPagina))
  const paginaActual = Math.min(pagina, totalPaginas)
  const visibles = filtrados.slice((paginaActual - 1) * porPagina, paginaActual * porPagina)

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex flex-wrap gap-2 rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface-sunken)] p-1">
          <Segment active={origen === 'catalogo'} label="Catálogo AthlonX" onClick={() => cambiarOrigen('catalogo')} />
          <Segment active={origen === 'propios'} label="Mis ejercicios" count={propios.length} onClick={() => cambiarOrigen('propios')} />
        </div>
        <span className="flex-1" />
        {limites && (
          <Badge tone="success">
            {usados} de {limites.propios} propios
          </Badge>
        )}
        <Button variant="primary" onClick={() => setCreando((c) => !c)}>
          <Plus size={14} /> {creando ? 'Cerrar' : 'Crear ejercicio propio'}
        </Button>
      </div>

      {creando && (
        <FormularioEjercicio
          limites={limites}
          usados={usados}
          onCrear={onCrear}
          onCreado={() => {
            setCreando(false)
            cambiarOrigen('propios')
          }}
        />
      )}

      {editando && onActualizado && <EditarEjercicio key={editando.id} ejercicio={editando} onCerrar={() => setEditando(null)} onGuardado={onActualizado} />}

      <label className="relative block">
        <span className="sr-only">Buscar ejercicio</span>
        <Search size={16} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ax-muted)]" />
        <input className={`${inputClass} pl-9`} value={busqueda} placeholder="Buscar ejercicio…" onChange={(e) => cambiarBusqueda(e.target.value)} />
        {busqueda && (
          <button
            type="button"
            aria-label="Limpiar"
            onClick={() => cambiarBusqueda('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-[var(--ax-muted)] hover:text-[var(--ax-text)]"
          >
            <X size={14} />
          </button>
        )}
      </label>

      <div className="flex flex-wrap gap-2">
        <Segment active={grupo === 'todos'} label="Todos" onClick={() => cambiarGrupo('todos')} />
        {GRUPOS.map((g) => (
          <Segment key={g} active={grupo === g} label={GRUPO_LABEL[g]} onClick={() => cambiarGrupo(g)} />
        ))}
      </div>

      {filtrados.length === 0 ? (
        <EmptyState icon={Dumbbell} title="Sin resultados" description={origen === 'propios' ? 'Todavía no has creado ejercicios propios.' : 'Prueba con otro nombre o cambia el filtro.'} />
      ) : (
        <>
          <p className="text-xs text-[var(--ax-muted)]">
            {filtrados.length} ejercicio{filtrados.length === 1 ? '' : 's'}
            {totalPaginas > 1 ? ` · página ${paginaActual} de ${totalPaginas}` : ''}
          </p>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {visibles.map((e) => (
              <TarjetaEjercicio
                key={e.slug ?? e.id}
                ejercicio={e}
                propio={origen === 'propios'}
                accion={onElegir ? () => onElegir(e, origen === 'propios') : undefined}
                onEditar={origen === 'propios' && onActualizado ? () => setEditando(e) : undefined}
              />
            ))}
          </div>
          <Paginador pagina={paginaActual} total={totalPaginas} onCambiar={setPagina} />
        </>
      )}
    </div>
  )
}

// Pestaña «Ejercicios»: explorar el catálogo sin armar rutina.
