'use client'

import { useRef, useState } from 'react'
import { frameSizes, ImageKind } from '../../../../../lib/image-compress'
import type { createImageuploadfieldPart1 } from '../actions/part-1'

// Estado y valores derivados de image-upload-field.
export function useImageuploadfieldState({
  label,
  value,
  kind,
  folder,
  slot,
  disabled = false,
  hint,
  onChange,
}: {
  label: string
  value: string | null
  kind: ImageKind
  folder: string
  slot: string
  disabled?: boolean
  hint?: string
  onChange: (url: string | null) => void
}) {
  const input = useRef<HTMLInputElement>(null)
  const drag = useRef<{ x: number; y: number; startX: number; startY: number } | null>(null)
  const [pending, setPending] = useState<Pending | null>(null)
  const [zoom, setZoom] = useState(1)
  // Zoom mínimo: muestra la imagen completa (sin recortar), para que el margen se vea tal cual.
  const [minZoom, setMinZoom] = useState(1)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  // Margen alrededor de la imagen (fracción del recuadro): evita que choque con el borde.
  const [margin, setMargin] = useState(0.1)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const frame = frameSizes[kind]
  return {
    label,
    value,
    kind,
    folder,
    slot,
    disabled,
    hint,
    onChange,
    input,
    drag,
    pending,
    setPending,
    zoom,
    setZoom,
    minZoom,
    setMinZoom,
    offset,
    setOffset,
    margin,
    setMargin,
    busy,
    setBusy,
    error,
    setError,
    frame,
  }
}

export type ImageuploadfieldVm = ReturnType<typeof useImageuploadfieldState> & ReturnType<typeof createImageuploadfieldPart1>

export type Pending = { file: File; url: string; imgWidth: number; imgHeight: number }
