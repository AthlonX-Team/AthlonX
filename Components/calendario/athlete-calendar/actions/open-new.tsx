import { toEditor } from '../utils'
import type { useAthleteCalendarState } from '../use-athlete-calendar-state'
import type { createAthleteAccountActions } from './account-actions'
import type { createAthleteFeedActions } from './feed-actions'
import type { createAthleteUpcomingActions } from './upcoming-actions'
import type { createAthleteRespondActions } from './respond-actions'
import type { createAthleteSaveEditor } from './save-editor'
import type { createAthleteDraftActions } from './draft-actions'

export function createAthleteOpenNew(
  ctx: ReturnType<typeof useAthleteCalendarState> &
    ReturnType<typeof createAthleteAccountActions> &
    ReturnType<typeof createAthleteFeedActions> &
    ReturnType<typeof createAthleteUpcomingActions> &
    ReturnType<typeof createAthleteRespondActions> &
    ReturnType<typeof createAthleteSaveEditor> &
    ReturnType<typeof createAthleteDraftActions>
) {
  const { anchor, defaultRemindersFor, isMgmt, mgmtId, openDraft, setSelected } = ctx

  function openNew() {
    setSelected(null)
    const base = isMgmt ? { ...toEditor(null, anchor), scope: mgmtId } : toEditor(null, anchor)
    openDraft({ ...base, reminders: defaultRemindersFor(base.eventType) })
  }

  return {
    openNew,
  }
}
