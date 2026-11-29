'use client'

import { Dumbbell, ImagePlus, Trash2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { validarFotoEjercicio } from '../../../lib/exercise-photo'
import { FOTO_MAX_LADO } from '../../../lib/exercises'
import { Button } from '../../mi-equipo/ui'

// archivo: foto nueva elegida (todavía sin subir). quitar: se pidió quitar la foto que ya tenía.
export type CambioFoto = { archivo: File | null; quitar: boolean }

// Portada de un ejercicio propio: vista previa, elegir o cambiar, quitar, con los límites a la vista.
export function CampoFoto({ fotoActual, onCambio }: { fotoActual: string | null; onCambio: (cambio: CambioFoto) => void }) {
  const [archivo, setArchivo] = useState<File | null>(null)
  const [vistaPrevia, setVistaPrevia] = useState<string | null>(null)
  const [quitar, setQuitar] = useState(false)
  const [error, setError] = useState('')
  const selector = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!archivo) return
    const url = URL.createObjectURL(archivo)
    setVistaPrevia(url)
    return () => URL.revokeObjectURL(url)
  }, [archivo])

  const mostrada = vistaPrevia ?? (quitar ? null : fotoActual)

  function cambiar(siguiente: CambioFoto) {
    setArchivo(siguiente.archivo)
    setQuitar(siguiente.quitar)
    if (!siguiente.archivo) setVistaPrevia(null)
    onCambio(siguiente)
  }

  async function elegir(elegida: File | undefined) {
    if (!elegida) return
    const motivo = await validarFotoEjercicio(elegida)
    if (selector.current) selector.current.value = ''
    if (motivo) return setError(motivo)
    setError('')
    cambiar({ archivo: elegida, quitar: false })
  }

  return (
    <div className="grid content-start gap-2">
      <div className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface)]">
        {mostrada ? <img src={mostrada} alt="" className="h-full w-full object-cover" /> : <Dumbbell size={22} aria-hidden="true" className="text-[var(--ax-muted)]" />}
      </div>
      <input ref={selector} type="file" accept="image/webp,image/jpeg,image/png" className="sr-only" tabIndex={-1} onChange={(e) => void elegir(e.target.files?.[0])} />
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" size="sm" icon={ImagePlus} onClick={() => selector.current?.click()}>{mostrada ? 'Cambiar foto' : 'Subir foto'}</Button>
        {mostrada && <Button variant="ghost" size="sm" icon={Trash2} onClick={() => cambiar({ archivo: null, quitar: true })}>Quitar</Button>}
      </div>
      <p className="text-xs text-[var(--ax-muted)]">WebP, JPG o PNG. Hasta 5 MB y {FOTO_MAX_LADO} px por lado.</p>
      {error && <p role="alert" className="text-xs font-medium text-[var(--ax-danger-text)]">{error}</p>}
    </div>
  )
}
