import { useEffect } from 'react';
import type { InjuriespanelVm } from './injuries-panel-vm';

// Efectos de injuries-panel: sincronizan con el estado y con los datos.
export function useInjuriespanelSync(vm: InjuriespanelVm) {
  const { load } = vm
  useEffect(() => { void load() }, [])
}
