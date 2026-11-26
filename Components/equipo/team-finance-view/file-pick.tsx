'use client'

import { Paperclip, X } from 'lucide-react'
import { useId, useRef } from 'react'
import { buttonClass } from '../../mi-equipo/ui'

// Adjuntar un archivo con el estilo del panel (reemplaza el "Choose File" nativo del navegador, que sale en inglés).
export function FilePick({ file, onChange, accept, label = 'Adjuntar archivo' }: { file: File | null; onChange: (file: File | null) => void; accept: string; label?: string }) {
  const id = useId()
  const input = useRef<HTMLInputElement>(null)
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-2.5">
      <input
        ref={input}
        id={id}
        type="file"
        accept={accept}
        className="sr-only"
        onChange={(event) => onChange(event.target.files?.[0] ?? null)}
      />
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
            onClick={() => {
              onChange(null)
              if (input.current) input.current.value = ''
            }}
            className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[var(--ax-muted)] hover:bg-[var(--ax-hover)] hover:text-[var(--ax-text)]"
          >
            <X size={15} aria-hidden="true" />
          </button>
        </span>
      ) : (
        <span className="text-[13px] text-[var(--ax-muted)]">Foto o PDF</span>
      )}
    </div>
  )
}
