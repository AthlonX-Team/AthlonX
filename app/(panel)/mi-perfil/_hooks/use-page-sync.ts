'use client'

import { useEffect } from 'react';
import { initialSection } from '../_components/utils';
import type { PageVm } from './page-vm';

// Efectos de page: sincronizan con el estado y con los datos.
export function usePageSync(vm: PageVm) {
  const { loaded, setSection, load } = vm
  useEffect(() => {
      void load()
    }, [load])
  
  useEffect(() => {
      if (loaded) setSection(initialSection(loaded.kind))
    }, [loaded])
}
