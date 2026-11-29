'use client'

import { supabase } from '../../../../../../lib/supabase'
import { Ejercicio, Limites, Rutina } from '../../../../../../lib/exercises'
import { Borrador } from '../../../utils'
import type { useGymroutinesState } from '../hooks/use-gym-routines-state'

export function createGymroutinesPart1(ctx: ReturnType<typeof useGymroutinesState>) {
  const {
    rutinas,
    setRutinas,
    limites,
    setLimites,
    catalogo,
    setCatalogo,
    propios,
    setPropios,
    setUsados,
    setArmando,
    editando,
    setEditando,
    nombre,
    setNombre,
    lineas,
    setLineas,
    setEligiendo,
    setConfirmar,
    error,
    setError,
    setMensaje,
    setGuardando,
  } = ctx

  async function cargar() {
    if (!supabase) return
    const [r, e] = await Promise.all([supabase.rpc('my_routines'), supabase.rpc('my_exercises')])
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
  async function crearEjercicio(datos: { nombre: string; grupo: string; equipo: string; fotoUrl?: string }) {
    if (!supabase) throw new Error('La conexión no está disponible.')
    const { error: fallo } = await supabase.rpc('save_athlete_exercise', {
      p_nombre: datos.nombre,
      p_grupo: datos.grupo,
      p_equipo: datos.equipo || null,
      p_foto_url: datos.fotoUrl ?? null,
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
      slug: l.slug,
      ejercicio_id: l.ejercicio_id,
      series: l.series,
      repeticiones: l.repeticiones,
      peso: l.peso,
      unidad: l.unidad,
      descanso_seg: l.descanso_seg,
    }))
    const { error: fallo } = await supabase.rpc('save_athlete_routine', {
      p_nombre: nombre,
      p_ejercicios: payload,
      p_rutina: editando,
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
  const topeLineas = limites ? limites.por_rutina : 6

  return {
    cargar,
    cerrar,
    abrirNueva,
    abrirEdicion,
    cambiar,
    mover,
    crearEjercicio,
    guardar,
    eliminar,
    sinCupo,
    topeLineas,
  }
}
