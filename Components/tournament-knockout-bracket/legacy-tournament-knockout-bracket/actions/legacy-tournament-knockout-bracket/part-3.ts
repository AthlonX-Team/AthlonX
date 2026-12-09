import { supabase } from '../../../../../lib/supabase'
import { footballRoundName } from '../../../../../lib/football-knockout'
import { createManualPairings } from '../../../utils'
import type { useLegacytournamentknockoutbracketState } from '../../_hooks/use-legacy-tournament-knockout-bracket-state'
import type { createLegacytournamentknockoutbracketPart1 } from './part-1'
import type { createLegacytournamentknockoutbracketPart2 } from './part-2'

export function createLegacytournamentknockoutbracketPart3(
  ctx: ReturnType<typeof useLegacytournamentknockoutbracketState> & ReturnType<typeof createLegacytournamentknockoutbracketPart1> & ReturnType<typeof createLegacytournamentknockoutbracketPart2>
) {
  const { tournamentId, teams, canManage, selectedDivision, setMessage, isBasketball, manualPairings, setManualPairings, courtsCount, loadBracket, bracketSize } = ctx

  // Genera la llave de fútbol (o de baloncesto 3x3) con los cruces definidos por el organizador.
  async function generateManualBracket() {
    if (!supabase || !canManage || !selectedDivision) return
    // Con una sola cancha, todos los cruces van a la cancha 1.
    const pairings = courtsCount === 1 ? manualPairings.map((pairing) => ({ ...pairing, courtNumber: '1' })) : manualPairings
    const divisionTeams = teams.filter((team) => team.division_id === selectedDivision)
    const selectedTeamIds = pairings.flatMap((pairing) => [pairing.localTeamId, pairing.visitorTeamId])
    const uniqueTeamIds = new Set(selectedTeamIds)

    if (divisionTeams.length !== bracketSize) {
      setMessage(`La división debe tener exactamente ${bracketSize} equipos para crear la llave.`)
      return
    }
    if (pairings.some((pairing) => !pairing.localTeamId || !pairing.visitorTeamId || !pairing.scheduledTime || !pairing.courtNumber)) {
      setMessage('Completa los dos equipos, la hora y la cancha de cada cruce.')
      return
    }
    if (selectedTeamIds.some((teamId) => !divisionTeams.some((team) => team.id === teamId))) {
      setMessage('Todos los equipos deben pertenecer a la división seleccionada.')
      return
    }
    if (uniqueTeamIds.size !== bracketSize) {
      setMessage(`Cada equipo debe aparecer exactamente una vez en ${bracketSize === 2 ? 'la final' : `los ${footballRoundName(bracketSize).toLowerCase()}`}.`)
      return
    }
    if (pairings.some((pairing) => pairing.localTeamId === pairing.visitorTeamId)) {
      setMessage('Un equipo no puede enfrentarse a sí mismo.')
      return
    }
    if (
      pairings.some((pairing) => {
        const court = Number(pairing.courtNumber)
        return !Number.isInteger(court) || court < 1 || court > courtsCount
      })
    ) {
      setMessage(`Las canchas disponibles son del 1 al ${courtsCount}.`)
      return
    }
    const occupiedSlots = new Set<string>()
    for (const pairing of pairings) {
      const slot = `${pairing.scheduledTime}:${pairing.courtNumber}`
      if (occupiedSlots.has(slot)) {
        setMessage('No puedes programar dos cruces a la misma hora en la misma cancha.')
        return
      }
      occupiedSlots.add(slot)
    }

    setMessage('')
    const { error } = await supabase.rpc(isBasketball ? 'generate_basketball_manual_bracket' : 'generate_football_eight_manual_bracket', {
      p_tournament_id: tournamentId,
      p_division_id: selectedDivision,
      p_pairings: pairings.map((pairing) => ({
        local_team_id: pairing.localTeamId,
        visitor_team_id: pairing.visitorTeamId,
        scheduled_time: pairing.scheduledTime,
        court_number: Number(pairing.courtNumber),
      })),
    })
    if (error) {
      setMessage(error.message)
      return
    }
    setMessage('Llave manual generada correctamente.')
    setManualPairings(createManualPairings(bracketSize / 2))
    await loadBracket()
  }

  return {
    generateManualBracket,
  }
}
