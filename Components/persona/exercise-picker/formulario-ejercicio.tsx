'use client'

import { Info } from 'lucide-react'
import { useState } from 'react'
import { borrarFotoSobrante, subirFotoEjercicio } from '../../../lib/exercise-photo'
import { GRUPO_LABEL, GRUPOS, Limites } from '../../../lib/exercises'
import { Button, FieldLabel, Notice, inputClass } from '../../mi-equipo/ui'
import { CambioFoto, CampoFoto } from './campo-foto'

export type DatosEjercicio = { nombre: string; grupo: string; equipo: string; fotoUrl?: string }

const vacio: DatosEjercicio = { nombre: '', grupo: 'pecho', equipo: '' }

// Formulario para crear un ejercicio propio. Solo define el movimiento; las series van en la rutina.
export function FormularioEjercicio({
  limites,
  usados,
  onCrear,
  onCreado,
}: {
  limites: Limites | null
  usados: number
  onCrear: (datos: DatosEjercicio) => Promise<void>
  onCreado: () => void
}) {
  const [nuevo, setNuevo] = useState<DatosEjercicio>(vacio)
  const [foto, setFoto] = useState<CambioFoto>({ archivo: null, quitar: false })
  const [error, setError] = useState('')
  const [guardando, setGuardando] = useState(false)
  const sinCupo = Boolean(limites && !limites.pro && usados >= limites.propios)

  async function crear() {
    if (!nuevo.nombre.trim()) return setError('Ponle un nombre al ejercicio.')
    setGuardando(true)
    setError('')
    let fotoUrl: string | undefined
    try {
      if (foto.archivo) fotoUrl = await subirFotoEjercicio(foto.archivo)
      await onCrear({ ...nuevo, fotoUrl })
    } catch (fallo) {
      // No se creó: la foto recién subida quedó sin usar y se borra.
      const aviso = await borrarFotoSobrante(fotoUrl)
      setGuardando(false)
      return setError(`${fallo instanceof Error ? fallo.message : 'No se pudo crear el ejercicio.'} ${aviso}`.trim())
    }
    setGuardando(false)
    setNuevo(vacio)
    onCreado()
  }

  return (
    <div className="grid gap-3 rounded-[12px] border border-[var(--ax-line)] bg-[var(--ax-surface-sunken)] p-4">
      {error && (
        <Notice tone="danger" icon={Info}>
          {error}
        </Notice>
      )}
      {sinCupo && (
        <Notice tone="neutral" icon={Info}>
          Llegaste al límite de {limites?.propios} ejercicios propios del plan Free. Con Atleta Pro, hasta 300.
        </Notice>
      )}
      <div className="grid gap-3 sm:grid-cols-[1fr_180px_180px]">
        <label className="block">
          <FieldLabel>Nombre *</FieldLabel>
          <input className={inputClass} value={nuevo.nombre} placeholder="Ej. Sentadilla búlgara" onChange={(e) => setNuevo({ ...nuevo, nombre: e.target.value })} />
        </label>
        <label className="block">
          <FieldLabel>Grupo</FieldLabel>
          <select className={inputClass} value={nuevo.grupo} onChange={(e) => setNuevo({ ...nuevo, grupo: e.target.value })}>
            {GRUPOS.map((g) => (
              <option key={g} value={g}>
                {GRUPO_LABEL[g]}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <FieldLabel>Equipo</FieldLabel>
          <input className={inputClass} value={nuevo.equipo} placeholder="Barra, mancuerna…" onChange={(e) => setNuevo({ ...nuevo, equipo: e.target.value })} />
        </label>
      </div>
      <div className="max-w-[200px]">
        <CampoFoto fotoActual={null} onCambio={setFoto} />
      </div>
      <p className="text-xs text-[var(--ax-muted)]">Aquí solo defines el movimiento. Las series y repeticiones van en la rutina.</p>
      <div className="flex justify-end">
        <Button variant="primary" disabled={guardando || sinCupo} onClick={() => void crear()}>
          {guardando ? 'Guardando…' : 'Guardar ejercicio'}
        </Button>
      </div>
    </div>
  )
}
