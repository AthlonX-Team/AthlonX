import { supabase } from '../../../../../../lib/supabase'
import { FixtureDateChange, FixtureMatchChange, FixtureNewMatch, FixtureTimeChange, PendingOperation } from '../_lib/types'
import type { useTournamentData } from '../_hooks/use-tournament-data'
import type { createTournamentBase } from './tournament-base'
import type { createSettingsActions } from './settings-actions'
import type { createFixtureQueueActions } from './fixture-queue-actions'
import type { createGenerateFixtureActions } from './generate-fixture-actions'

export function createOperationActions(
  ctx: ReturnType<typeof useTournamentData> &
    ReturnType<typeof createTournamentBase> &
    ReturnType<typeof createSettingsActions> &
    ReturnType<typeof createFixtureQueueActions> &
    ReturnType<typeof createGenerateFixtureActions>
) {
  const { data, error, matches, message, officialPlayerId, performGenerateFixture, teams, tournament } = ctx

  async function applyOperation(operation: PendingOperation, userId: string): Promise<string | null> {
    if (!supabase || !tournament) return 'No se pudo identificar el torneo.'

    if (operation.kind === 'invite-team') {
      const { error } = await supabase
        .from('tournament_team_invitations')
        .insert({ tournament_id: tournament.id, team_id: operation.payload.teamId, division_id: operation.payload.divisionId, invited_by: userId })
      return error?.message || null
    }

    if (operation.kind === 'add-team') {
      const { error } = await supabase.from('tournament_teams').insert({ tournament_id: tournament.id, team_id: operation.payload.teamId, division_id: operation.payload.divisionId })
      return error?.message || null
    }

    if (operation.kind === 'remove-team') {
      const { error } = await supabase.from('tournament_teams').delete().eq('tournament_id', tournament.id).eq('team_id', operation.payload.teamId).eq('division_id', operation.payload.divisionId)
      return error?.message || null
    }

    if (operation.kind === 'add-quick-team') {
      const { data: temporaryTeam, error: teamError } = await supabase
        .from('teams')
        .insert({
          name: operation.payload.name,
          logo_url: operation.payload.logoUrl || null,
          contact_phone: operation.payload.phone || null,
          country: tournament.country || 'Panama',
          city: tournament.location || null,
          discipline_id: tournament.discipline?.id || null,
          created_by: userId,
          is_public: true,
          is_official: false,
          temporary_tournament_id: tournament.id,
        })
        .select('id')
        .single()
      if (teamError || !temporaryTeam) return teamError?.message || 'No se pudo crear el equipo temporal.'
      const { error: linkError } = await supabase.from('tournament_teams').insert({ tournament_id: tournament.id, team_id: temporaryTeam.id, division_id: operation.payload.divisionId })
      if (linkError) await supabase.from('teams').delete().eq('id', temporaryTeam.id)
      return linkError?.message || null
    }

    if (operation.kind === 'add-quick-player') {
      const { data: temporaryPlayer, error: playerError } = await supabase
        .from('players')
        .insert({
          full_name: operation.payload.name,
          shirt_number: operation.payload.shirtNumber ? Number(operation.payload.shirtNumber) : null,
          position: operation.payload.position || null,
          created_by: userId,
          is_official: false,
          temporary_tournament_id: tournament.id,
        })
        .select('id')
        .single()
      if (playerError || !temporaryPlayer) return playerError?.message || 'No se pudo crear el jugador temporal.'
      const { error: linkError } = await supabase.from('team_players').insert({ team_id: operation.payload.teamId, player_id: temporaryPlayer.id })
      if (linkError) await supabase.from('players').delete().eq('id', temporaryPlayer.id)
      return linkError?.message || null
    }

    if (operation.kind === 'add-existing-player') {
      const { error } = await supabase.from('team_players').insert({ team_id: operation.payload.teamId, player_id: operation.payload.playerId })
      return error?.message || null
    }

    if (operation.kind === 'claim-guest-player') {
      const { error } = await supabase.rpc('claim_tournament_guest_player', { p_guest_player_id: operation.payload.guestPlayerId, p_official_player_id: operation.payload.officialPlayerId })
      return error?.message || null
    }

    if (operation.kind === 'update-fixture') {
      const dateChanges = JSON.parse(operation.payload.dateChanges || '[]') as FixtureDateChange[]
      const timeChanges = JSON.parse(operation.payload.timeChanges || '[]') as FixtureTimeChange[]
      const matchChanges = JSON.parse(operation.payload.matchChanges || '[]') as FixtureMatchChange[]
      const newMatches = JSON.parse(operation.payload.newMatches || '[]') as FixtureNewMatch[]
      const deletedMatchIds = JSON.parse(operation.payload.deletedMatchIds || '[]') as string[]
      for (const change of dateChanges) {
        const { error } = await supabase.from('fixtures').update({ calendar_date: change.calendarDate }).eq('id', change.fixtureId)
        if (error) return error.message
      }
      for (const change of timeChanges) {
        const { error } = await supabase.from('matches').update({ scheduled_time: change.scheduledTime }).eq('id', change.matchId)
        if (error) return error.message
      }
      for (const change of matchChanges) {
        const { error } = await supabase.from('matches').update({ local_team_id: change.localTeamId, visitor_team_id: change.visitorTeamId }).eq('id', change.matchId)
        if (error) return error.message
      }
      if (deletedMatchIds.length) {
        const { error } = await supabase.from('matches').delete().in('id', deletedMatchIds)
        if (error) return error.message
      }
      if (newMatches.length) {
        const { error } = await supabase
          .from('matches')
          .insert(
            newMatches.map((match) => ({
              fixture_id: match.fixtureId,
              division_id: match.divisionId,
              local_team_id: match.localTeamId,
              visitor_team_id: match.visitorTeamId,
              scheduled_time: match.scheduledTime,
            }))
          )
        if (error) return error.message
      }
      return null
    }

    return performGenerateFixture(operation)
  }

  return {
    applyOperation,
  }
}
