import { supabase } from '../../../../../../lib/supabase';
import { formatEditValue, normalizeDivisionName } from '../_lib/tournament-utils';
import { EditValues, PendingChange, PointRules } from '../_lib/types';
import type { useTournamentData } from '../_hooks/use-tournament-data';
import type { createTournamentBase } from './tournament-base';

export function createSettingsActions(ctx: ReturnType<typeof useTournamentData> & ReturnType<typeof createTournamentBase>) {
  const { data, dirtySection, disciplines, editMode, error, loadTournament, matches, message, modalities, pendingChanges, pendingDivisionNames, pendingSection, pointRules, saveDestination, section, setDirtySection, setMessage, setPendingChanges, setPendingDivisionNames, setPendingSection, setPointRules, setSaveDestination, setSection, teams, tournament } = ctx

  function requestSave(values: EditValues, divisionNames: string[], rules: PointRules) {
    const before: EditValues = { name: tournament.name, season: tournament.season || '', status: tournament.status, start_date: tournament.start_date || '', end_date: tournament.end_date || '', country: tournament.country || 'Panamá', location: tournament.location || '', discipline_id: tournament.discipline?.id || '', modality_id: tournament.modality?.id || '' }
    const labels: Record<keyof EditValues, string> = { name: 'Nombre', season: 'Temporada', status: 'Estado', start_date: 'Fecha inicial', end_date: 'Fecha final', country: 'País', location: 'Ciudad', discipline_id: 'Disciplina', modality_id: 'Modalidad' }
    const changes = Object.keys(values).reduce<Record<string, PendingChange>>((current, key) => { const field = key as keyof EditValues; if (before[field] !== values[field]) current[field] = { label: labels[field], before: formatEditValue(field, before[field], disciplines, modalities), after: formatEditValue(field, values[field], disciplines, modalities), beforeValue: before[field] || null, afterValue: values[field] || null }; return current }, {})
    if (!values.name.trim() || !values.start_date) return setMessage('Completa el nombre y la fecha de inicio del torneo.')
    if (![rules.win, rules.draw, rules.loss].every((value) => Number.isInteger(value) && value >= 0)) return setMessage('Los puntos deben ser números enteros de 0 o más.')
    const currentRules = pointRules ?? { win: 4, draw: 2, loss: 0 }
    const ruleFields: [keyof PointRules, string][] = [['win', 'Puntos por victoria'], ['draw', 'Puntos por empate'], ['loss', 'Puntos por derrota']]
    for (const [key, label] of ruleFields) {
      if (rules[key] !== currentRules[key]) changes[`points_${key}`] = { label, before: String(currentRules[key]), after: String(rules[key]), beforeValue: String(currentRules[key]), afterValue: String(rules[key]) }
    }
    const currentDivisionNames = data.divisions.map((division) => division.name)
    const divisionChanged = currentDivisionNames.length !== divisionNames.length || currentDivisionNames.some((name, index) => normalizeDivisionName(name) !== normalizeDivisionName(divisionNames[index] || ''))
    const selectedNames = new Set(divisionNames.map(normalizeDivisionName))
    const removedDivisions = data.divisions.filter((division) => !selectedNames.has(normalizeDivisionName(division.name)))
    if (removedDivisions.some((division) => teams.some((team) => team.division_id === division.id) || matches.some((match) => normalizeDivisionName(match.division_name || '') === normalizeDivisionName(division.name)))) return setMessage('No se puede eliminar una división que ya tiene equipos o partidos vinculados.')
    if (!Object.keys(changes).length && !divisionChanged) return setMessage('No hay cambios nuevos para guardar.')
    if (divisionChanged) changes.divisions = { label: 'Divisiones', before: currentDivisionNames.join(' · ') || 'Sin divisiones', after: divisionNames.join(' · ') || 'Sin divisiones', beforeValue: null, afterValue: null }
    setMessage('')
    setPendingDivisionNames(divisionNames)
    setPendingChanges(changes)
  }

  function requestSection(nextSection: typeof section) {
    if (nextSection === section) return
    if (editMode && dirtySection === section) {
      setPendingSection(nextSection)
      return
    }
    setSection(nextSection)
  }

  function discardUnsavedChanges() {
    if (!pendingSection) return
    setDirtySection(null)
    setSection(pendingSection)
    setPendingSection(null)
    setMessage('')
  }

  function saveBeforeNavigate() {
    if (section === 'general') {
      setSaveDestination(pendingSection)
      setPendingSection(null)
      const form = document.getElementById('edit-tournament-form') as HTMLFormElement | null
      form?.requestSubmit()
    }
  }

  async function confirmSave(password: string) {
    if (!supabase || !pendingChanges || !tournament) return
    const { data: userData } = await supabase.auth.getUser()
    if (!userData.user?.email) return setMessage('No se pudo identificar el correo de la cuenta.')
    const { error: reauthError } = await supabase.auth.signInWithPassword({ email: userData.user.email, password })
    if (reauthError) return setMessage('La contraseña no es correcta. No se guardaron cambios.')
    const changes: Partial<EditValues> = Object.fromEntries(Object.entries(pendingChanges).filter(([field]) => field !== 'divisions' && !field.startsWith('points_')).map(([field, change]) => [field, change.afterValue]))
    if (Object.keys(changes).length) {
      const { error: updateError } = await supabase.from('tournaments').update(changes).eq('id', tournament.id).eq('created_by', userData.user.id)
      if (updateError) return setMessage(updateError.message)
    }
    if (Object.keys(pendingChanges).some((field) => field.startsWith('points_'))) {
      const next: PointRules = { win: Number(pendingChanges.points_win?.afterValue ?? pointRules?.win ?? 4), draw: Number(pendingChanges.points_draw?.afterValue ?? pointRules?.draw ?? 2), loss: Number(pendingChanges.points_loss?.afterValue ?? pointRules?.loss ?? 0) }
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
        const { error: insertError } = await supabase.from('tournament_divisions').insert(addedDivisionNames.map((name, index) => ({ tournament_id: tournament.id, name, sort_order: currentDivisions.length + index })))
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


  return {
    requestSave,
    requestSection,
    discardUnsavedChanges,
    saveBeforeNavigate,
    confirmSave,
  }
}
