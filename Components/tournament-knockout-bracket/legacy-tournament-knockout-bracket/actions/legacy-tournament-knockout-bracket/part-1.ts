import { isFootballBracketSize } from '../../../../../lib/football-knockout'
import { supabase } from '../../../../../lib/supabase'
import { createManualPairings } from '../../../utils'
import { BracketMatch, Stage } from '../../../types'
import type { useLegacytournamentknockoutbracketState } from '../../_hooks/use-legacy-tournament-knockout-bracket-state'

export function createLegacytournamentknockoutbracketPart1(ctx: ReturnType<typeof useLegacytournamentknockoutbracketState>) {
  const {
    tournamentId,
    teams,
    matches,
    canManage,
    footballKnockout,
    setStages,
    setBracketMatches,
    selectedDivision,
    setLoading,
    setMessage,
    isBasketball,
    setCourtsCount,
    setBracketSize,
    setManualPairings,
    setConfirmDelete,
    setDeleting,
  } = ctx

  async function loadBracket() {
    if (!supabase || !selectedDivision) {
      setLoading(false)
      return
    }
    setLoading(true)
    const [{ data: stageData }, { data: settings }] = await Promise.all([
      supabase
        .from('tournament_knockout_stages')
        .select('id, division_id, name, round_number, bracket_size')
        .eq('tournament_id', tournamentId)
        .eq('division_id', selectedDivision)
        .order('round_number'),
      supabase.from('tournament_competition_settings').select('courts_count, max_teams').eq('tournament_id', tournamentId).maybeSingle(),
    ])
    setCourtsCount(Math.max(1, Number(settings?.courts_count || 1)))
    const maxTeams = Number(settings?.max_teams)
    if (footballKnockout && !isBasketball && isFootballBracketSize(maxTeams)) {
      setBracketSize(maxTeams)
      setManualPairings((current) => (current.length === maxTeams / 2 ? current : createManualPairings(maxTeams / 2)))
    }
    const loadedStages = (stageData || []) as Stage[]
    const stageIds = loadedStages.map((stage) => stage.id)
    const { data: matchData } = stageIds.length
      ? await supabase
          .from('tournament_knockout_matches')
          .select('id, stage_id, position, local_team_id, visitor_team_id, ' + 'winner_team_id, local_source, visitor_source, source_match_id, status')
          .in('stage_id', stageIds)
          .order('position')
      : { data: [] }
    setStages(loadedStages)
    setBracketMatches((matchData || []) as BracketMatch[])
    setLoading(false)
    await advanceByes(loadedStages, (matchData || []) as BracketMatch[])
  }
  // Propaga los cruces incompletos sin crear partidos ficticios.
  async function advanceByes(loadedStages: Stage[], loadedMatches: BracketMatch[]) {
    if (!supabase || !canManage) return
    for (const stage of loadedStages) {
      const nextStage = loadedStages.find((item) => item.round_number === stage.round_number + 1)
      if (!nextStage) continue
      const byes = loadedMatches.filter((item) => item.stage_id === stage.id && item.status === 'bye')
      for (const bye of byes) {
        const winner = bye.local_team_id || bye.visitor_team_id
        if (!winner) continue
        await supabase
          .from('tournament_knockout_matches')
          .update({
            winner_team_id: winner,
            status: 'finished',
          })
          .eq('id', bye.id)
        await supabase
          .from('tournament_knockout_matches')
          .update({
            [bye.position % 2 ? 'local_team_id' : 'visitor_team_id']: winner,
          })
          .eq('stage_id', nextStage.id)
          .eq('position', Math.ceil(bye.position / 2))
      }
    }
  }
  function rankedTeams() {
    const divisionTeams = teams.filter((team) => team.division_id === selectedDivision)
    return divisionTeams
      .map((team) => {
        let points = 0
        let difference = 0
        let scored = 0
        matches
          .filter((match) => match.status === 'finished' && match.division_id === selectedDivision && (match.local_team_id === team.id || match.visitor_team_id === team.id))
          .forEach((match) => {
            const local = match.local_team_id === team.id
            const forTeam = local ? match.local_score : match.visitor_score
            const against = local ? match.visitor_score : match.local_score
            scored += forTeam
            difference += forTeam - against
            points += forTeam > against ? 3 : forTeam === against ? 1 : 0
          })
        return { team, points, difference, scored }
      })
      .sort((a, b) => b.points - a.points || b.difference - a.difference || b.scored - a.scored)
      .map((row) => row.team)
  }
  // Elimina la llave de fútbol (o de baloncesto 3x3) para poder generar una nueva con cruces sorteados.
  async function deleteBracket() {
    if (!supabase || !canManage || !footballKnockout) return
    setDeleting(true)
    setMessage('')
    const { error } = await supabase.rpc(isBasketball ? 'delete_basketball_bracket' : 'delete_football_eight_bracket', { p_tournament_id: tournamentId })
    setDeleting(false)
    if (error) {
      setConfirmDelete(false)
      return setMessage(error.message)
    }
    window.location.reload()
  }

  return {
    loadBracket,
    advanceByes,
    rankedTeams,
    deleteBracket,
  }
}
