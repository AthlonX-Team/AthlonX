import type { useAthleteCalendarState } from './use-athlete-calendar-state'
import type { createAthleteAccountActions } from './actions/account-actions'
import type { createAthleteDraftActions } from './actions/draft-actions'
import type { createAthleteFeedActions } from './actions/feed-actions'
import type { createAthleteNow } from './actions/now-derived'
import type { createAthleteOpenNew } from './actions/open-new'
import type { createAthleteRender } from './actions/render-helpers'
import type { createAthleteRespondActions } from './actions/respond-actions'
import type { createAthleteSaveEditor } from './actions/save-editor'
import type { createAthleteUpcomingActions } from './actions/upcoming-actions'

// Objeto con el estado, las acciones y los derivados del calendario del atleta.
export type AthleteVm = ReturnType<typeof useAthleteCalendarState> &
  ReturnType<typeof createAthleteAccountActions> &
  ReturnType<typeof createAthleteDraftActions> &
  ReturnType<typeof createAthleteFeedActions> &
  ReturnType<typeof createAthleteNow> &
  ReturnType<typeof createAthleteOpenNew> &
  ReturnType<typeof createAthleteRender> &
  ReturnType<typeof createAthleteRespondActions> &
  ReturnType<typeof createAthleteSaveEditor> &
  ReturnType<typeof createAthleteUpcomingActions>
