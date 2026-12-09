import { supabase } from '../../../../../../lib/supabase'
import { ShootoutKick } from '../_lib/types'
import type { useMatchHighlightState } from '../_hooks/use-match-highlight-state'
import type { createMatchStatusDerived } from './match-derived-a'
import type { createMatchStatsDerived } from './match-derived-b'
import type { createMatchBasketballActions } from './match-basketball-actions'
import type { createMatchPeriodActions } from './match-period-actions'

export function createMatchShootoutActions(
  ctx: ReturnType<typeof useMatchHighlightState> &
    ReturnType<typeof createMatchStatusDerived> &
    ReturnType<typeof createMatchStatsDerived> &
    ReturnType<typeof createMatchBasketballActions> &
    ReturnType<typeof createMatchPeriodActions>
) {
  const { isFootballKnockout, live, loadedRules, matchPhase, secondsRef, setActionError, setSaving, setShootoutKicks, shootoutDraft, status, match, canManage } = ctx

  async function togglePause() {
    if (!supabase || !canManage || match.status !== 'live') return
    const paused = !match.is_paused
    const { error } = await supabase
      .from('matches')
      .update({ is_paused: paused, elapsed_seconds: secondsRef.current, started_at: paused ? match.started_at : new Date().toISOString() })
      .eq('id', match.id)
    if (error) return setActionError(error.message)
    window.dispatchEvent(new CustomEvent('athlonx-tournament-updated'))
    window.dispatchEvent(new CustomEvent('athlonx-tournament-updated'))
  }

  async function registerShootout() {
    if (!supabase || !canManage || !loadedRules?.penalty_shootout_allowed) return
    if (isFootballKnockout && (matchPhase !== 'penalty_shootout' || match.status !== 'live')) return
    if (!shootoutDraft) return
    const local = Number(shootoutDraft.local)
    const visitor = Number(shootoutDraft.visitor)
    if (!Number.isInteger(local) || !Number.isInteger(visitor) || local < 0 || visitor < 0 || local === visitor) {
      setActionError('La tanda debe tener marcadores enteros y un ganador.')
      return
    }
    const { error } = await supabase
      .from('matches')
      .update({
        match_phase: 'penalty_shootout',
        shootout_local_score: local,
        shootout_visitor_score: visitor,
        status: 'finished',
        is_paused: true,
        finished_at: new Date().toISOString(),
      })
      .eq('id', match.id)
    if (error) return setActionError(error.message)
    window.dispatchEvent(new CustomEvent('athlonx-tournament-updated'))
    window.dispatchEvent(new CustomEvent('athlonx-tournament-updated'))
  }

  // Registra un tiro y deja que Supabase determine si ya existe un ganador.
  async function recordShootoutKick(teamId: string, result: 'goal' | 'miss') {
    if (!supabase || !canManage || !isFootballKnockout) return
    if (matchPhase !== 'penalty_shootout' || match.status !== 'live') return

    setSaving(true)
    const { data, error } = await supabase.rpc('register_football_shootout_kick', {
      p_match_id: match.id,
      p_team_id: teamId,
      p_result: result,
    })
    setSaving(false)

    if (error) return setActionError(error.message)

    const { data: kickData, error: kickError } = await supabase
      .from('match_shootout_kicks')
      .select('id, round_number, team_id, result')
      .eq('match_id', match.id)
      .order('round_number', { ascending: true })
      .order('created_at', { ascending: true })
    if (kickError) return setActionError(kickError.message)

    setShootoutKicks((kickData || []) as ShootoutKick[])
    window.dispatchEvent(new CustomEvent('athlonx-tournament-updated'))

    const resultData = data as { finished?: boolean }
    if (resultData?.finished) window.dispatchEvent(new CustomEvent('athlonx-tournament-updated'))
  }

  return {
    togglePause,
    registerShootout,
    recordShootoutKick,
  }
}
