'use client'

import { useEffect, useRef, useState, PointerEvent } from 'react'
import { clampFrameOffset, fitZoom, frameScale, frameSizes, maxMargin, FrameView, ImageKind } from '../../../lib/image-compress'
import { uploadProfileImage } from '../../../lib/image-upload'
import { Pending } from './image-upload-field-modules/hooks/use-image-upload-field-state'
import { readSize } from '../utils'
import { createImageuploadfieldPart1 } from './image-upload-field-modules/actions/part-1'
import { useImageuploadfieldState } from './image-upload-field-modules/hooks/use-image-upload-field-state'
import { useImageuploadfieldSync } from './image-upload-field-modules/hooks/use-image-upload-field-sync'
import { ImageuploadfieldBlock1 } from './image-upload-field-modules/sections/block-1'

export function ImageUploadField({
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
  const estado = useImageuploadfieldState({ label, value, kind, folder, slot, disabled, hint, onChange })
  const r0 = createImageuploadfieldPart1({ ...estado })
  const todo = { ...estado, ...r0 }

  useImageuploadfieldSync(todo)
  return (
    <div className="space-y-2">
      <ImageuploadfieldBlock1 vm={todo} />
    </div>
  )
}
