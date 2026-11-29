'use client'

import { Paperclip, X } from 'lucide-react'
import { useEffect, useId, useRef } from 'react'
import { buttonClass } from './utils'

type Props = {
  file: File | null
  onChange: (file: File | null) => void
  accept: string
  label?: string
  // Texto cuando todavía no hay archivo.
  vacio?: string
}

// Adjuntar un archivo con el estilo del panel. Reemplaza el control nativo del navegador
// ("Seleccionar archivo / Ningún archivo seleccionado"), que se ve distinto en cada navegador y no respeta el diseño.
export function FilePick({ file, onChange, accept, label = 'Adjuntar archivo', vacio = 'Ningún archivo seleccionado' }: Props) {
  const id = useId()
  const input = useRef<HTMLInputElement>(null)

  // Si quien lo usa borra el archivo (al quitarlo o al guardar el formulario), el control nativo también se limpia;
  // así se puede volver a elegir el mismo archivo.
  useEffect(() => {
    if (!file && input.current) input.current.value = ''
  }, [file])

  return (
    <div className="flex min-w-0 flex-wrap items-center gap-2.5">
      <input ref={input} id={id} type="file" accept={accept} className="sr-only" onChange={(event) => onChange(event.target.files?.[0] ?? null)} />
      <label htmlFor={id} className={buttonClass('secondary', 'md')}>
        <Paperclip size={16} aria-hidden="true" />
        {file ? 'Cambiar archivo' : label}
      </label>
      {file ? (
        <span className="flex min-w-0 items-center gap-1.5 text-sm text-[var(--ax-text)]">
          <span className="truncate">{file.name}</span>
          <button
            type="button"
            aria-label="Quitar archivo"
            onClick={() => onChange(null)}
            className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[var(--ax-muted)] hover:bg-[var(--ax-hover)] hover:text-[var(--ax-text)]"
          >
            <X size={15} aria-hidden="true" />
          </button>
        </span>
      ) : (
        <span className="text-[13px] text-[var(--ax-muted)]">{vacio}</span>
      )}
    </div>
  )
}
