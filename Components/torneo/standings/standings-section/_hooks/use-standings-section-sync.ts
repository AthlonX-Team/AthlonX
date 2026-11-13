import { useEffect } from 'react'
import { supabase } from '../../../../../lib/supabase'
import { AdjustmentHistory, StandingAdjustment } from '../../types'
import type { StandingssectionVm } from './standings-section-vm'

// Efectos de standings-section: sincronizan con el estado y con los datos.
export function useStandingssectionSync(vm: StandingssectionVm) {
  const {
    tournament,
    teams,
    matches,
    selectedDivisionId,
    setSelectedDivisionId,
    setIsOwner,
    setAdjustments,
    setAdjustmentHistory,
    tiebreakers,
    setTiebreakers,
    setQualifyingTeams,
    setPointValues,
    setOrganizationLogo,
    reason,
  } = vm
  useEffect(() => {
    if (!teams.some((team) => team.division_id === selectedDivisionId)) setSelectedDivisionId(teams[0]?.division_id || '')
  }, [selectedDivisionId, teams])

  useEffect(() => {
    let active = true
    async function loadStandingsData() {
      if (!supabase) return
      const [{ data: owner }, { data: userData }, { data: settings }, { data: rules }, { data: rows }, { data: organization }, { data: history }] = await Promise.all([
        supabase.from('tournaments').select('created_by').eq('id', tournament.id).maybeSingle(),
        supabase.auth.getUser(),
        supabase.from('tournament_competition_settings').select('qualifying_teams_per_group, points_for_win, points_for_draw, points_for_loss').eq('tournament_id', tournament.id).maybeSingle(),
        tournament.modality?.id ? supabase.from('sport_modality_rules').select('tiebreakers').eq('modality_id', tournament.modality.id).maybeSingle() : Promise.resolve({ data: null }),
        supabase.from('tournament_standing_adjustments').select('division_id, team_id, points_adjustment, reason').eq('tournament_id', tournament.id),
        tournament.organization?.id ? supabase.from('organizations').select('logo_url').eq('id', tournament.organization.id).maybeSingle() : Promise.resolve({ data: null }),
        supabase
          .from('tournament_standing_adjustment_history')
          .select('id, division_id, team_id, points_adjustment, reason, created_at, created_by')
          .eq('tournament_id', tournament.id)
          .order('created_at', { ascending: false }),
      ])
      if (!active) return
      setIsOwner(Boolean(owner?.created_by && owner.created_by === userData.user?.id))
      if (settings?.qualifying_teams_per_group) setQualifyingTeams(settings.qualifying_teams_per_group)
      if (settings?.points_for_win != null) setPointValues({ win: settings.points_for_win, draw: settings.points_for_draw ?? 0, loss: settings.points_for_loss ?? 0 })
      setTiebreakers(Array.isArray(rules?.tiebreakers) ? rules.tiebreakers : [])
      setAdjustments((rows ?? []) as StandingAdjustment[])
      setOrganizationLogo((organization as { logo_url?: string | null } | null)?.logo_url || null)
      setAdjustmentHistory((history ?? []) as AdjustmentHistory[])
    }
    void loadStandingsData()
    return () => {
      active = false
    }
  }, [matches, tournament.id, tournament.modality?.id, tournament.organization?.id])
}
