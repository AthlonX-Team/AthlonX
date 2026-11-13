import { useEffect } from 'react'
import type { ImageuploadfieldVm } from './use-image-upload-field-state'

// Efectos de image-upload-field: sincronizan con el estado y con los datos.
export function useImageuploadfieldSync(vm: ImageuploadfieldVm) {
  const { pending } = vm
  useEffect(
    () => () => {
      if (pending) URL.revokeObjectURL(pending.url)
    },
    [pending]
  )
}
