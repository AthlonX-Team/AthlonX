import { supabase } from '../../../../lib/supabase';
import { addDays, startOfDay, FeedItem } from '../../../../lib/athlete-calendar';
import type { useAthleteCalendarState } from '../use-athlete-calendar-state';
import type { createAthleteAccountActions } from './account-actions';
import type { createAthleteFeedActions } from './feed-actions';

export function createAthleteUpcomingActions(ctx: ReturnType<typeof useAthleteCalendarState> & ReturnType<typeof createAthleteAccountActions> & ReturnType<typeof createAthleteFeedActions>) {
  const { feed, setUpcoming } = ctx

  async function loadUpcoming() {
    if (!supabase) return
    const from = startOfDay(new Date())
    const { data } = await feed(from, addDays(from, 60))
    setUpcoming(((data ?? []) as FeedItem[]).sort((a, b) => a.starts_at.localeCompare(b.starts_at)))
  }

  return {
    loadUpcoming,
  }
}
