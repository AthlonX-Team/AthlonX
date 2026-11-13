'use client'

import { useEffect } from 'react';
import type { PageVm } from './page-vm';

// Efectos de page: sincronizan con el estado y con los datos.
export function usePageSync(vm: PageVm) {
  const { canEdit, setMessage, load } = vm
  useEffect(() => {
      if (!canEdit) return
      load().catch((err: Error) => setMessage({ tone: 'danger', text: err.message }))
      // Carga inicial del catálogo.
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [canEdit])
}
