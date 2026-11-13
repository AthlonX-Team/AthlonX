'use client'

import { useEffect } from 'react'
import { PAGE_SIZE } from '../_components/utils'
import type { PageVm } from './page-vm'

// Efectos de page: sincronizan con el estado y con los datos.
export function usePageSync(vm: PageVm) {
  const { typeFilter, setVisible } = vm
  useEffect(() => {
    setVisible(PAGE_SIZE)
  }, [typeFilter])
}
