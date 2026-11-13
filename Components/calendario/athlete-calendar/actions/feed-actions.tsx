import { supabase } from '../../../../lib/supabase';
import { holidayItems } from '../../../../lib/holidays';
import { rangeFor, FeedItem } from '../../../../lib/athlete-calendar';
import type { useAthleteCalendarState } from '../use-athlete-calendar-state';
import type { createAthleteAccountActions } from './account-actions';

export function createAthleteFeedActions(ctx: ReturnType<typeof useAthleteCalendarState> & ReturnType<typeof createAthleteAccountActions>) {
  const { anchor, message, setItems, setMessage, view, organization, team } = ctx

  function feed(from: Date, to: Date) {
    if (team) return supabase!.rpc('calendar_team_feed', { p_team: team.id, p_from: from.toISOString(), p_to: to.toISOString() })
    if (organization) return supabase!.rpc('calendar_org_feed', { p_org: organization.id, p_from: from.toISOString(), p_to: to.toISOString() })
    return supabase!.rpc('calendar_my_feed', { p_from: from.toISOString(), p_to: to.toISOString() })
  }

  async function loadFeed() {
    if (!supabase) return
    const { from, to } = rangeFor(view, anchor)
    const { data, error } = await feed(from, to)
    if (error) return setMessage({ tone: 'danger', text: error.message })
    // Feriados del país de la cuenta (equipo, organización o persona); los trae Google cada día.
    const pad = (n: number) => String(n).padStart(2, '0')
    const day = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
    const { data: holidayRows } = await supabase.rpc('calendar_holidays', { p_from: day(from), p_to: day(to), p_team: team?.id ?? null, p_org: organization?.id ?? null })
    setItems([...((data ?? []) as FeedItem[]), ...holidayItems(from, to, holidayRows as Array<{ holiday_date: string; name: string }> | null)])
  }

  return {
    feed,
    loadFeed,
  }
}
