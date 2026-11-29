'use client'

import { useEffect, useState } from 'react'
import { TrainingPanel } from '../../../Components/persona/training-panel'
import { GymRoutines } from '../../../Components/persona/gym-routines/gym-routines/gym-routines'
import { TeamSessions } from '../../../Components/persona/team-sessions/team-sessions/team-sessions'
import { CatalogoEjercicios } from '../../../Components/persona/exercise-picker'
import { supabase } from '../../../lib/supabase'
import type { Ejercicio, Limites } from '../../../lib/exercises'
import { PageHeader, Segment } from '../../../Components/mi-equipo/ui'
import { PersonaShell } from '../../../Components/persona/persona-ui'
import { useEsEntrenador } from '../../../Components/persona/training/use-es-entrenador'

type Pestana = 'rutinas' | 'ejercicios' | 'sesiones'

export default function TrainingPage() {
  const [pestana, setPestana] = useState<Pestana>('rutinas')
  const [catalogo, setCatalogo] = useState<Ejercicio[]>([])
  const [propios, setPropios] = useState<Ejercicio[]>([])
  const [limites, setLimites] = useState<Limites | null>(null)
  const [usados, setUsados] = useState(0)
  const esEntrenador = useEsEntrenador()

  async function cargarEjercicios() {
    if (!supabase) return
    const { data, error } = await supabase.rpc('my_exercises')
    if (error || !data) return
    const d = data as { catalogo: Ejercicio[]; propios: Ejercicio[]; propios_usados: number; limites: Limites }
    setCatalogo(d.catalogo)
    setPropios(d.propios)
    setLimites(d.limites)
    setUsados(d.propios_usados)
  }

  useEffect(() => {
    if (pestana === 'ejercicios') void cargarEjercicios()
  }, [pestana])

  async function crearEjercicio(datos: { nombre: string; grupo: string; equipo: string; fotoUrl?: string }) {
    if (!supabase) throw new Error('La conexión no está disponible.')
    const { error } = await supabase.rpc('save_athlete_exercise', {
      p_nombre: datos.nombre,
      p_grupo: datos.grupo,
      p_equipo: datos.equipo || null,
      p_foto_url: datos.fotoUrl ?? null,
    })
    if (error) throw new Error(error.message)
    await cargarEjercicios()
  }

  return (
    <PersonaShell>
      <PageHeader title="Entrenamiento" description="Tus rutinas de gimnasio y las sesiones de tu equipo." />

      <div className="flex flex-wrap gap-2">
        <Segment active={pestana === 'rutinas'} label="Mis rutinas" onClick={() => setPestana('rutinas')} />
        <Segment active={pestana === 'ejercicios'} label="Ejercicios" onClick={() => setPestana('ejercicios')} />
        <Segment active={pestana === 'sesiones'} label={esEntrenador ? 'Planificar sesiones' : 'Sesiones'} onClick={() => setPestana('sesiones')} />
      </div>

      {/* Rutinas a la izquierda y las sesiones del equipo a la derecha, como en el diseño.
          Con el editor de rutina abierto, pasa a una columna para que el catálogo tenga todo el ancho (4 x 2). */}
      {pestana === 'rutinas' && (
        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_420px] xl:has-[[data-editor-rutina]]:grid-cols-1">
          <GymRoutines />
          <TeamSessions />
        </div>
      )}

      {pestana === 'ejercicios' && <CatalogoEjercicios catalogo={catalogo} propios={propios} limites={limites} usados={usados} onCrear={crearEjercicio} onActualizado={cargarEjercicios} />}

      {pestana === 'sesiones' && <TrainingPanel incrustado />}
    </PersonaShell>
  )
}
