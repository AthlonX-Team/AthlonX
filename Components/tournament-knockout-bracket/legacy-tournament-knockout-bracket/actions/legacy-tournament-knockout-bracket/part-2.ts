import { supabase } from '../../../../../lib/supabase'
import { Stage } from '../../../types'
import { footballRoundName } from '../../../../../lib/football-knockout'
import { nextPowerOfTwo, stageName } from '../../../utils'
import type { useLegacytournamentknockoutbracketState } from '../../_hooks/use-legacy-tournament-knockout-bracket-state'
import type { createLegacytournamentknockoutbracketPart1 } from './part-1'

export function createLegacytournamentknockoutbracketPart2(ctx: ReturnType<typeof useLegacytournamentknockoutbracketState> & ReturnType<typeof createLegacytournamentknockoutbracketPart1>) {
  const { tournamentId, canManage, footballKnockout, stages, selectedDivision, setMessage, isBasketball, loadBracket, rankedTeams, bracketSize: knockoutSize } = ctx

  async function generateBracket() {
    if (!supabase || !canManage || !selectedDivision) return
    setMessage('')
    const ranked = rankedTeams()
    if (footballKnockout) {
      if (ranked.length !== knockoutSize)
        return setMessage(`Se necesitan exactamente ${knockoutSize} equipos en la división para generar ${knockoutSize === 2 ? 'la final' : `los ${footballRoundName(knockoutSize).toLowerCase()}`}.`)
      if (stages.length) return setMessage('La llave ya está generada. Los ganadores avanzan al finalizar cada partido.')
      const { error } = await supabase.rpc(isBasketball ? 'generate_basketball_bracket' : 'generate_football_eight_bracket', { p_tournament_id: tournamentId, p_division_id: selectedDivision })
      if (error) return setMessage(error.message)
      window.location.reload()
      return
    }
    if (ranked.length < 2) {
      setMessage('Se necesitan al menos dos equipos en la división.')
      return
    }
    const bracketSize = nextPowerOfTwo(ranked.length)
    await supabase.from('tournament_knockout_stages').delete().eq('tournament_id', tournamentId).eq('division_id', selectedDivision)
    const stageRows = Array.from({ length: Math.log2(bracketSize) }, (_, index) => ({
      tournament_id: tournamentId,
      division_id: selectedDivision,
      name: stageName(bracketSize / 2 ** index),
      round_number: index + 1,
      bracket_size: bracketSize / 2 ** index,
      status: 'pending',
    }))
    const { data: createdStages, error: stageError } = await supabase.from('tournament_knockout_stages').insert(stageRows).select()
    if (stageError || !createdStages) {
      setMessage(stageError?.message || 'No se pudo crear la llave.')
      return
    }
    const firstStage = (createdStages as Stage[]).sort((a, b) => a.round_number - b.round_number)[0]
    const seeded = Array.from({ length: bracketSize / 2 }, (_, index) => ({
      stage_id: firstStage.id,
      position: index + 1,
      local_team_id: ranked[index * 2]?.id || null,
      visitor_team_id: ranked[index * 2 + 1]?.id || null,
      local_source: ranked[index * 2] ? null : 'Clasificado',
      visitor_source: ranked[index * 2 + 1] ? null : 'Clasificado',
      status: ranked[index * 2] && ranked[index * 2 + 1] ? 'scheduled' : 'bye',
    }))
    const laterRounds = (createdStages as Stage[])
      .filter((stage) => stage.id !== firstStage.id)
      .sort((a, b) => a.round_number - b.round_number)
      .flatMap((stage, stageIndex) =>
        Array.from(
          {
            length: stage.bracket_size / 2,
          },
          (_, index) => ({
            stage_id: stage.id,
            position: index + 1,
            local_team_id: null,
            visitor_team_id: null,
            local_source: `Ganador de ${stageName(stage.bracket_size * 2)} ${index * 2 + 1}`,
            visitor_source: `Ganador de ${stageName(stage.bracket_size * 2)} ${index * 2 + 2}`,
            status: 'pending',
            _stageIndex: stageIndex,
          })
        )
      )
      .map(({ _stageIndex, ...match }) => match)
    const { error: matchError } = await supabase.from('tournament_knockout_matches').insert([...seeded, ...laterRounds])
    if (matchError) setMessage(matchError.message)
    else {
      setMessage(`Llave de ${bracketSize} equipos generada. Los cupos restantes avanzan automáticamente.`)
      await loadBracket()
    }
  }

  return {
    generateBracket,
  }
}
