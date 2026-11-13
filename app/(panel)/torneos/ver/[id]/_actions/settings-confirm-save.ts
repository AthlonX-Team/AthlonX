import { supabase } from '../../../../../../lib/supabase'
import { normalizeDivisionName } from '../_lib/tournament-utils'
import { EditValues, PointRules } from '../_lib/types'
import type { useTournamentData } from '../_hooks/use-tournament-data'
import type { createTournamentBase } from './tournament-base'

// Guarda los cambios pendientes del torneo tras confirmar la contraseña: datos, puntos y divisiones.
export function createConfirmSave(ctx: ReturnType<typeof useTournamentData> & ReturnType<typeof createTournamentBase>) {
  const {
    data,
    loadTournament,
    pendingChanges,
    pendingDivisionNames,
    pendingSection,
    pointRules,
    saveDestination,
    setDirtySection,
    setMessage,
    setPendingChanges,
    setPendingDivisionNames,
    setPendingSection,
    setPointRules,
    setSaveDestination,
    setSection,
    tournament,
  } = ctx

  async function confirmSave(password: string) {
    if (!supabase || !pendingChanges || !tournament) return
    const { data: userData } = await supabase.auth.getUser()
    if (!userData.user?.email) return setMessage('No se pudo identificar el correo de la cuenta.')
    const { error: reauthError } = await supabase.auth.signInWithPassword({ email: userData.user.email, password })
    if (reauthError) return setMessage('La contraseña no es correcta. No se guardaron cambios.')
    const changes: Partial<EditValues> = Object.fromEntries(
      Object.entries(pendingChanges)
        .filter(([field]) => field !== 'divisions' && !field.startsWith('points_'))
        .map(([field, change]) => [field, change.afterValue])
    )
    if (Object.keys(changes).length) {
      const { error: updateError } = await supabase.from('tournaments').update(changes).eq('id', tournament.id).eq('created_by', userData.user.id)
      if (updateError) return setMessage(updateError.message)
    }
    if (Object.keys(pendingChanges).some((field) => field.startsWith('points_'))) {
      const next: PointRules = {
        win: Number(pendingChanges.points_win?.afterValue ?? pointRules?.win ?? 4),
        draw: Number(pendingChanges.points_draw?.afterValue ?? pointRules?.draw ?? 2),
        loss: Number(pendingChanges.points_loss?.afterValue ?? pointRules?.loss ?? 0),
      }
      const pointColumns = { points_for_win: next.win, points_for_draw: next.draw, points_for_loss: next.loss }
      const { data: settingsRow, error: lookupError } = await supabase.from('tournament_competition_settings').select('tournament_id').eq('tournament_id', tournament.id).maybeSingle()
      if (lookupError) return setMessage(lookupError.message)
      const { error: rulesError } = settingsRow
        ? await supabase.from('tournament_competition_settings').update(pointColumns).eq('tournament_id', tournament.id)
        : await supabase.from('tournament_competition_settings').insert({ tournament_id: tournament.id, competition_format: 'round_robin', ...pointColumns })
      if (rulesError) return setMessage(rulesError.message)
      setPointRules(next)
    }
    if (pendingDivisionNames) {
      const currentDivisions = data?.divisions ?? []
      const selectedNames = new Set(pendingDivisionNames.map(normalizeDivisionName))
      const removedDivisionIds = currentDivisions.filter((division) => !selectedNames.has(normalizeDivisionName(division.name))).map((division) => division.id)
      const currentNames = new Set(currentDivisions.map((division) => normalizeDivisionName(division.name)))
      const addedDivisionNames = pendingDivisionNames.filter((name) => !currentNames.has(normalizeDivisionName(name)))
      if (removedDivisionIds.length) {
        const { error: deleteError } = await supabase.from('tournament_divisions').delete().eq('tournament_id', tournament.id).in('id', removedDivisionIds)
        if (deleteError) return setMessage(deleteError.message)
      }
      if (addedDivisionNames.length) {
        const { error: insertError } = await supabase
          .from('tournament_divisions')
          .insert(addedDivisionNames.map((name, index) => ({ tournament_id: tournament.id, name, sort_order: currentDivisions.length + index })))
        if (insertError) return setMessage(insertError.message)
      }
    }
    setPendingChanges(null)
    setPendingDivisionNames(null)
    setDirtySection(null)
    const destination = saveDestination || pendingSection
    setPendingSection(null)
    setSaveDestination(null)
    setMessage('Cambios guardados correctamente.')
    await loadTournament()
    if (destination) setSection(destination)
  }

  return { confirmSave }
}
