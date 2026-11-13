import { supabase } from '../../../../../../lib/supabase'
import type { useMatchHighlightState } from '../_hooks/use-match-highlight-state'
import type { createMatchStatusDerived } from './match-derived-a'
import type { createMatchStatsDerived } from './match-derived-b'

export function createMatchBasketballActions(ctx: ReturnType<typeof useMatchHighlightState> & ReturnType<typeof createMatchStatusDerived> & ReturnType<typeof createMatchStatsDerived>) {
  const { isBasketball, live, localScore, regularPeriodLimit, secondsRef, setActionError, setSaving, status, visitorScore, match, canManage } = ctx

  async function basketballAction(action: string, args: Record<string, unknown> = {}) {
    if (!supabase || !canManage) return
    setSaving(true)
    const { error } = await supabase.rpc('basketball_match_action', { p_match_id: match.id, p_version: match.basketball_version ?? 0, p_action: action, ...args })
    setSaving(false)
    if (error) return setActionError(error.message)
    window.dispatchEvent(new CustomEvent('athlonx-tournament-updated'))
    window.dispatchEvent(new CustomEvent('athlonx-tournament-updated'))
  }
  async function basketballPeriodAction() {
    if (!match.is_paused) return basketballAction('pause')
    if (match.match_phase !== 'extra_time' && secondsRef.current >= regularPeriodLimit) {
      return localScore === visitorScore ? basketballAction('overtime') : basketballAction('finish')
    }
    return basketballAction('start')
  }
  async function changeStatus(status: 'live' | 'finished') {
    if (!supabase || !canManage) return
    if (isBasketball && status === 'live') return basketballAction('start')
    setSaving(true)
    const { error } = await supabase
      .from('matches')
      .update({ status, period: 'first_half', is_paused: status === 'finished', elapsed_seconds: secondsRef.current, started_at: status === 'live' ? new Date().toISOString() : match.started_at })
      .eq('id', match.id)
    setSaving(false)
    if (error) return setActionError(error.message)
    window.dispatchEvent(new CustomEvent('athlonx-tournament-updated'))
    window.dispatchEvent(new CustomEvent('athlonx-tournament-updated'))
  }

  return {
    basketballAction,
    basketballPeriodAction,
    changeStatus,
  }
}
