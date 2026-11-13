import { findClashes, itemKind, startOfDay } from '../../../../lib/athlete-calendar'
import type { useAthleteCalendarState } from '../use-athlete-calendar-state'
import type { createAthleteAccountActions } from './account-actions'
import type { createAthleteFeedActions } from './feed-actions'
import type { createAthleteUpcomingActions } from './upcoming-actions'
import type { createAthleteRespondActions } from './respond-actions'
import type { createAthleteSaveEditor } from './save-editor'
import type { createAthleteDraftActions } from './draft-actions'
import type { createAthleteOpenNew } from './open-new'
import type { createAthleteRender } from './render-helpers'

export function createAthleteNow(
  ctx: ReturnType<typeof useAthleteCalendarState> &
    ReturnType<typeof createAthleteAccountActions> &
    ReturnType<typeof createAthleteFeedActions> &
    ReturnType<typeof createAthleteUpcomingActions> &
    ReturnType<typeof createAthleteRespondActions> &
    ReturnType<typeof createAthleteSaveEditor> &
    ReturnType<typeof createAthleteDraftActions> &
    ReturnType<typeof createAthleteOpenNew> &
    ReturnType<typeof createAthleteRender>
) {
  const { filter, isOrg, upcoming } = ctx

  const now = new Date()
  const nextMatch = upcoming.find((item) => itemKind(item) === 'partido' && new Date(item.starts_at) >= now) ?? null
  const daysLeft = nextMatch ? Math.max(0, Math.round((startOfDay(new Date(nextMatch.starts_at)).getTime() - startOfDay(now).getTime()) / 86400000)) : 0
  const nextActivities = upcoming.filter((item) => new Date(item.ends_at) >= now).slice(0, 5)
  const clashes = isOrg ? findClashes(upcoming.filter((item) => new Date(item.ends_at) >= now)) : []

  return {
    now,
    nextMatch,
    daysLeft,
    nextActivities,
    clashes,
  }
}
