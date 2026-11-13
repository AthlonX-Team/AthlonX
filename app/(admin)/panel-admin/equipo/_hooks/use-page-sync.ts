'use client'

import { useEffect } from 'react';
import type { PageVm } from './page-vm';

// Efectos de page: sincronizan con el estado y con los datos.
export function usePageSync(vm: PageVm) {
  const { caller, newRole, setNewRole, setMessage, creatableRoles, load } = vm
  useEffect(() => {
      if (!caller || caller === 'colaborador') return
      load().catch((err: Error) => setMessage({ tone: 'danger', text: err.message }))
      // Carga inicial del equipo del panel.
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [caller])
  
  useEffect(() => {
      if (creatableRoles.length && !creatableRoles.includes(newRole)) setNewRole(creatableRoles[0])
      // Solo reajusta el rol elegido cuando cambian los roles que puede crear.
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [caller])
}
