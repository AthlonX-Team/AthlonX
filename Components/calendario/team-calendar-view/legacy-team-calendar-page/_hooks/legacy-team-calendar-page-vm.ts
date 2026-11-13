import type { useLegacyteamcalendarpageState } from './use-legacy-team-calendar-page-state'
import type { createLegacyteamcalendarpagePart1 } from '../actions/legacy-team-calendar-page/part-1'
import type { createLegacyteamcalendarpagePart2 } from '../actions/legacy-team-calendar-page/part-2'
import type { createLegacyteamcalendarpagePart3 } from '../actions/legacy-team-calendar-page/part-3'
import type { createLegacyteamcalendarpagePart4 } from '../actions/legacy-team-calendar-page/part-4'

// Objeto con estado, acciones y derivados de legacy-team-calendar-page.
export type LegacyteamcalendarpageVm = ReturnType<typeof useLegacyteamcalendarpageState> &
  ReturnType<typeof createLegacyteamcalendarpagePart1> &
  ReturnType<typeof createLegacyteamcalendarpagePart2> &
  ReturnType<typeof createLegacyteamcalendarpagePart3> &
  ReturnType<typeof createLegacyteamcalendarpagePart4>
