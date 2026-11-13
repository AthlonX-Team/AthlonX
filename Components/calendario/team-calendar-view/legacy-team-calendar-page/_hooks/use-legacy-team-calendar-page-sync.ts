import { useEffect } from 'react';
import type { LegacyteamcalendarpageVm } from './legacy-team-calendar-page-vm';

// Efectos de legacy-team-calendar-page: sincronizan con el estado y con los datos.
export function useLegacyteamcalendarpageSync(vm: LegacyteamcalendarpageVm) {
  const { loadCalendar } = vm
  useEffect(() => {
      void loadCalendar()
    }, [])
}
