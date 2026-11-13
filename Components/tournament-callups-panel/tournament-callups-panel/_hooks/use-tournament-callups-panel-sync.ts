import { useEffect } from 'react'
import { supabase } from '../../../../lib/supabase'
import { TeamStaff } from '../../types'
import { toDateTimeLocal } from '../../utils'
import type { TournamentcallupspanelVm } from './tournament-callups-panel-vm'

// Efectos de tournament-callups-panel: sincronizan con el estado y con los datos.
export function useTournamentcallupspanelSync(vm: TournamentcallupspanelVm) {
  const {
    tournamentId,
    initialMatchId,
    fixtureDates,
    callups,
    callupPlayers,
    setTeamStaff,
    selectedDateNumber,
    setSelectedDateNumber,
    selectedTeamId,
    setSelectedTeamId,
    selectedDivisionId,
    setSelectedDivisionId,
    setSelectedPlayerIds,
    setPlayerShirtNumbers,
    setInactivePlayerId,
    setDeadlineDraft,
    selectedFixture,
    visibleTeams,
    selectedTeam,
    fixtureDeadline,
    hasUnsavedChanges,
    loadCallups,
  } = vm
  useEffect(() => {
    void loadCallups()
  }, [tournamentId])

  // Carga el cuerpo técnico activo del equipo seleccionado para la lista oficial.
  useEffect(() => {
    let active = true

    async function loadTeamStaff() {
      if (!supabase || !selectedTeam?.id) {
        setTeamStaff([])
        return
      }
      const { data: members } = await supabase.rpc('get_team_members_for_manager', {
        p_team_id: selectedTeam.id,
      })
      if (!active) return
      setTeamStaff(
        (members ?? [])
          .filter((member) => member.role === 'entrenador' || member.role === 'staff')
          .map((member) => ({
            user_id: member.user_id,
            full_name: member.full_name || 'Perfil sin nombre',
            role: member.role as TeamStaff['role'],
            role_label: member.role_label,
          }))
      )
    }

    void loadTeamStaff()
    return () => {
      active = false
    }
  }, [selectedTeam?.id])

  useEffect(() => {
    const nextFixture = fixtureDates.find((fixture) => fixture.matches.some((match) => match.id === initialMatchId))
    if (nextFixture && selectedDateNumber !== nextFixture.dateNumber) setSelectedDateNumber(nextFixture.dateNumber)
    if (!selectedFixture && fixtureDates[0]) setSelectedDateNumber(fixtureDates[0].dateNumber)
  }, [fixtureDates, initialMatchId, selectedDateNumber, selectedFixture])

  useEffect(() => {
    const current = visibleTeams.find((team) => team.id === selectedTeamId && team.division_id === selectedDivisionId)
    if (!current) {
      setSelectedTeamId(visibleTeams[0]?.id || '')
      setSelectedDivisionId(visibleTeams[0]?.division_id || '')
    }
  }, [selectedDivisionId, selectedTeamId, visibleTeams])

  useEffect(() => {
    const current = callups.find((callup) => callup.fixture_id === selectedFixture?.fixtureId && callup.team_id === selectedTeam?.id && callup.division_id === selectedTeam?.division_id)
    const currentPlayers = callupPlayers.filter((player) => player.callup_id === current?.id && player.state !== 'no_participante')
    setSelectedPlayerIds(currentPlayers.map((player) => player.player_id))
    setPlayerShirtNumbers(Object.fromEntries(currentPlayers.filter((player) => player.shirt_number !== null).map((player) => [player.player_id, String(player.shirt_number)])))
    setInactivePlayerId(current?.non_participant_player_id || '')
  }, [callupPlayers, callups, selectedFixture?.fixtureId, selectedTeam?.division_id, selectedTeam?.id])

  useEffect(() => {
    setDeadlineDraft(fixtureDeadline ? toDateTimeLocal(fixtureDeadline) : '')
  }, [fixtureDeadline, selectedFixture?.fixtureId])

  useEffect(() => {
    if (!hasUnsavedChanges) return
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault()
      event.returnValue = ''
    }
    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => window.removeEventListener('beforeunload', handleBeforeUnload)
  }, [hasUnsavedChanges])
}
