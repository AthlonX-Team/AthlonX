'use client'

import { Info, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { borrarFotoSobrante, subirFotoEjercicio } from '../../../lib/exercise-photo'
import { Ejercicio, GRUPO_LABEL, GRUPOS } from '../../../lib/exercises'
import { supabase } from '../../../lib/supabase'
import { Button, FieldLabel, Notice, inputClass } from '../../mi-equipo/ui'
import { CambioFoto, CampoFoto } from './campo-foto'

// Panel para editar o eliminar un ejercicio propio: nombre, grupo, equipo y foto de portada.
export function EditarEjercicio({ ejercicio, onCerrar, onGuardado }: { ejercicio: Ejercicio; onCerrar: () => void; onGuardado: () => Promise<void> | void }) {
  const [nombre, setNombre] = useState(ejercicio.nombre)
  const [grupo, setGrupo] = useState(ejercicio.grupo)
  const [equipo, setEquipo] = useState(ejercicio.equipo ?? '')
  const [foto, setFoto] = useState<CambioFoto>({ archivo: null, quitar: false })
  const [confirmando, setConfirmando] = useState(false)
  const [error, setError] = useState('')
  const [ocupado, setOcupado] = useState(false)

  // Tras guardar o eliminar: recarga la lista y borra el archivo de la foto que sobra, si la hay.
  async function terminar(fotoSobrante: string | null, hecho: string) {
    await onGuardado()
    const aviso = await borrarFotoSobrante(fotoSobrante)
    setOcupado(false)
    if (aviso) return setError(`${hecho}. ${aviso}`)
    onCerrar()
  }

  async function guardar() {
    if (!supabase || !ejercicio.id) return
    if (!nombre.trim()) return setError('Ponle un nombre al ejercicio.')
    setOcupado(true)
    setError('')
    let fotoUrl: string | null = null
    let fotoSobrante: string | null = null
    try {
      fotoUrl = foto.archivo ? await subirFotoEjercicio(foto.archivo) : null
      const { data, error: fallo } = await supabase.rpc('update_athlete_exercise', {
        p_id: ejercicio.id,
        p_nombre: nombre,
        p_grupo: grupo,
        p_equipo: equipo,
        p_foto_url: fotoUrl,
        p_quitar_foto: foto.quitar && !foto.archivo,
      })
      if (fallo) throw new Error(fallo.message)
      fotoSobrante = data as string | null
    } catch (fallo) {
      // No se guardó: la foto recién subida quedó sin usar y se borra.
      const aviso = await borrarFotoSobrante(fotoUrl)
      setOcupado(false)
      return setError(`${fallo instanceof Error ? fallo.message : 'No se pudo guardar el ejercicio.'} ${aviso}`.trim())
    }
    await terminar(fotoSobrante, 'Los cambios se guardaron')
  }

  async function eliminar() {
    if (!supabase || !ejercicio.id) return
    setOcupado(true)
    setError('')
    const { data, error: fallo } = await supabase.rpc('delete_athlete_exercise', { p_id: ejercicio.id })
    if (fallo) {
      setOcupado(false)
      return setError(fallo.message)
    }
    await terminar(data as string | null, 'El ejercicio se eliminó')
  }

  return (
    <div role="group" aria-label={`Editar ${ejercicio.nombre}`} className="ax-drop-in grid gap-4 rounded-[12px] border border-[var(--ax-line-strong)] bg-[var(--ax-surface-sunken)] p-4">
      <p className="text-sm font-semibold text-[var(--ax-text)]">Editar ejercicio</p>
      {error && (
        <Notice tone="danger" icon={Info}>
          {error}
        </Notice>
      )}
      <div className="grid gap-4 sm:grid-cols-[200px_minmax(0,1fr)]">
        <CampoFoto fotoActual={ejercicio.foto_url ?? null} onCambio={setFoto} />
        <div className="grid content-start gap-3">
          <label className="block">
            <FieldLabel>Nombre *</FieldLabel>
            <input className={inputClass} value={nombre} onChange={(e) => setNombre(e.target.value)} />
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <FieldLabel>Grupo</FieldLabel>
              <select className={inputClass} value={grupo} onChange={(e) => setGrupo(e.target.value)}>
                {GRUPOS.map((g) => <option key={g} value={g}>{GRUPO_LABEL[g]}</option>)}
              </select>
            </label>
            <label className="block">
              <FieldLabel>Equipo</FieldLabel>
              <input className={inputClass} value={equipo} placeholder="Barra, mancuerna…" onChange={(e) => setEquipo(e.target.value)} />
            </label>
          </div>
        </div>
      </div>
      {confirmando ? (
        <div
          role="alertdialog"
          aria-label={`Eliminar ${ejercicio.nombre}`}
          className="ax-drop-in flex flex-col gap-3 rounded-[14px] border border-[var(--ax-danger-line)] bg-[var(--ax-danger-soft)] p-4"
        >
          <p className="text-sm font-semibold leading-5 text-[var(--ax-text)] [overflow-wrap:anywhere]">
            ¿Eliminar «{ejercicio.nombre}»? Se borra el ejercicio y su foto, y se quita de las rutinas que lo usan.
          </p>
          <div className="flex flex-wrap justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={() => setConfirmando(false)} disabled={ocupado}>Volver</Button>
            <Button variant="danger" size="sm" onClick={() => void eliminar()} disabled={ocupado}>{ocupado ? 'Eliminando…' : 'Eliminar ejercicio'}</Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Button variant="ghost" size="sm" icon={Trash2} onClick={() => setConfirmando(true)} disabled={ocupado}>Eliminar ejercicio</Button>
          <div className="flex flex-wrap gap-2">
            <Button variant="ghost" onClick={onCerrar} disabled={ocupado}>Cancelar</Button>
            <Button variant="primary" onClick={() => void guardar()} disabled={ocupado}>{ocupado ? 'Guardando…' : 'Guardar cambios'}</Button>
          </div>
        </div>
      )}
    </div>
  )
}
