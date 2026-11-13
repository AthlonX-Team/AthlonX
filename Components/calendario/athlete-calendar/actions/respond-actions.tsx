import { supabase } from '../../../../lib/supabase'
import { addDays, formatDayLabel, FeedItem } from '../../../../lib/athlete-calendar'
import type { useAthleteCalendarState } from '../use-athlete-calendar-state'
import type { createAthleteAccountActions } from './account-actions'
import type { createAthleteFeedActions } from './feed-actions'
import type { createAthleteUpcomingActions } from './upcoming-actions'

export function createAthleteRespondActions(
  ctx: ReturnType<typeof useAthleteCalendarState> & ReturnType<typeof createAthleteAccountActions> & ReturnType<typeof createAthleteFeedActions> & ReturnType<typeof createAthleteUpcomingActions>
) {
  const { anchor, editor, loadAccount, loadFeed, message, setAnchor, setEditor, setMessage, setRefrescoEncuesta, setSelected, view, organization, team } = ctx

  function moveAnchor(step: number) {
    if (view === 'mes') setAnchor(new Date(anchor.getFullYear(), anchor.getMonth() + step, 1))
    else if (view === 'semana') setAnchor(addDays(anchor, 7 * step))
    else setAnchor(addDays(anchor, step))
  }

  function navLabel() {
    if (view === 'mes') return anchor.toLocaleDateString('es-PA', { month: 'long', year: 'numeric' })
    if (view === 'semana') return 'Semana del ' + anchor.toLocaleDateString('es-PA', { day: 'numeric', month: 'short' })
    if (view === 'dia') return formatDayLabel(anchor)
    return 'Próximos 60 días'
  }

  async function respond(item: FeedItem, response: 'voy' | 'tal_vez' | 'no_voy') {
    if (!supabase || (item.source !== 'team' && item.source !== 'organization')) return
    const { error } = await supabase.rpc('calendar_set_attendance', { p_source: item.source, p_event_id: item.id, p_response: response })
    if (!error) setRefrescoEncuesta((n) => n + 1)
    if (error) return setMessage({ tone: 'danger', text: error.message })
    setMessage({ tone: 'success', text: 'Tu respuesta quedó guardada.' })
    await loadFeed()
    setSelected((current) => (current ? { ...current, my_response: response } : current))
  }

  async function removeActivity(item: FeedItem) {
    if (!supabase) return
    const { error } =
      item.source === 'organization'
        ? await supabase.from('organization_calendar_events').delete().eq('id', item.id)
        : organization && item.source === 'team'
          ? await supabase.rpc('calendar_org_delete_team_event', { p_org: organization.id, p_id: item.id })
          : item.source === 'team'
            ? await supabase.rpc('calendar_delete_team_event', { p_id: item.id })
            : await supabase.rpc('calendar_delete_personal_activity', { p_id: item.id })
    if (error) return setMessage({ tone: 'danger', text: error.message })
    setSelected(null)
    // Solo se cierra el formulario si era justo ese evento; un borrador de otra actividad se conserva.
    if (editor?.id === item.id) setEditor(null)
    setMessage({ tone: 'success', text: 'Actividad eliminada.' })
    await loadAccount()
    await loadFeed()
  }

  return {
    moveAnchor,
    navLabel,
    respond,
    removeActivity,
  }
}
