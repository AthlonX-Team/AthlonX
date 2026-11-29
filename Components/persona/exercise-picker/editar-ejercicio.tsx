'use client'

import { Dumbbell, ImagePlus, Info, Trash2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { validarFotoEjercicio, subirFotoEjercicio } from '../../../lib/exercise-photo'
import { Ejercicio, FOTO_MAX_LADO, GRUPO_LABEL, GRUPOS } from '../../../lib/exercises'
import { supabase } from '../../../lib/supabase'
import { Button, FieldLabel, Notice, inputClass } from '../../mi-equipo/ui'

// Panel para editar un ejercicio propio: nombre, grupo, equipo y foto personalizada.
export function EditarEjercicio({ ejercicio, onCerrar, onGuardado }: { ejercicio: Ejercicio; onCerrar: () => void; onGuardado: () => Promise<void> | void }) {
  const [nombre, setNombre] = useState(ejercicio.nombre)
  const [grupo, setGrupo] = useState(ejercicio.grupo)
  const [equipo, setEquipo] = useState(ejercicio.equipo ?? '')
  const [archivo, setArchivo] = useState<File | null>(null)
  const [vistaPrevia, setVistaPrevia] = useState<string | null>(null)
  const [quitarFoto, setQuitarFoto] = useState(false)
  const [error, setError] = useState('')
  const [guardando, setGuardando] = useState(false)
  const selector = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!archivo) return
    const url = URL.createObjectURL(archivo)
    setVistaPrevia(url)
    return () => URL.revokeObjectURL(url)
  }, [archivo])

  const fotoActual = vistaPrevia ?? (quitarFoto ? null : (ejercicio.foto_url ?? null))

  async function elegirFoto(elegida: File | undefined) {
    if (!elegida) return
    const motivo = await validarFotoEjercicio(elegida)
    if (selector.current) selector.current.value = ''
    if (motivo) return setError(motivo)
    setError('')
    setQuitarFoto(false)
    setArchivo(elegida)
  }

  async function guardar() {
    if (!supabase || !ejercicio.id) return
    if (!nombre.trim()) return setError('Ponle un nombre al ejercicio.')
    setGuardando(true)
    setError('')
    try {
      const fotoUrl = archivo ? await subirFotoEjercicio(archivo) : null
      const { error: fallo } = await supabase.rpc('update_athlete_exercise', {
        p_id: ejercicio.id,
        p_nombre: nombre,
        p_grupo: grupo,
        p_equipo: equipo,
        p_foto_url: fotoUrl,
        p_quitar_foto: quitarFoto && !archivo,
      })
      if (fallo) throw new Error(fallo.message)
      await onGuardado()
      onCerrar()
    } catch (fallo) {
      setError(fallo instanceof Error ? fallo.message : 'No se pudo guardar el ejercicio.')
    } finally {
      setGuardando(false)
    }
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
        <div className="grid content-start gap-2">
          <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface)]">
            {fotoActual ? <img src={fotoActual} alt="" className="h-full w-full object-cover" /> : <Dumbbell size={22} aria-hidden="true" className="text-[var(--ax-muted)]" />}
          </div>
          <input ref={selector} type="file" accept="image/webp,image/jpeg,image/png" className="sr-only" tabIndex={-1} onChange={(e) => void elegirFoto(e.target.files?.[0])} />
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" size="sm" icon={ImagePlus} onClick={() => selector.current?.click()}>{fotoActual ? 'Cambiar foto' : 'Subir foto'}</Button>
            {fotoActual && <Button variant="ghost" size="sm" icon={Trash2} onClick={() => { setArchivo(null); setVistaPrevia(null); setQuitarFoto(true) }}>Quitar</Button>}
          </div>
          <p className="text-xs text-[var(--ax-muted)]">WebP, JPG o PNG. Hasta 5 MB y {FOTO_MAX_LADO} px por lado.</p>
        </div>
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
      <div className="flex flex-wrap justify-end gap-2">
        <Button variant="ghost" onClick={onCerrar} disabled={guardando}>Cancelar</Button>
        <Button variant="primary" onClick={() => void guardar()} disabled={guardando}>{guardando ? 'Guardando…' : 'Guardar cambios'}</Button>
      </div>
    </div>
  )
}
