import { formatEditValue, normalizeDivisionName } from '../_lib/tournament-utils'
import { EditValues, PendingChange, PointRules } from '../_lib/types'
import type { useTournamentData } from '../_hooks/use-tournament-data'
import type { createTournamentBase } from './tournament-base'
import { createConfirmSave } from './settings-confirm-save'

export function createSettingsActions(ctx: ReturnType<typeof useTournamentData> & ReturnType<typeof createTournamentBase>) {
  const {
    data,
    dirtySection,
    disciplines,
    editMode,
    error,
    loadTournament,
    matches,
    message,
    modalities,
    pendingChanges,
    pendingDivisionNames,
    pendingSection,
    pointRules,
    saveDestination,
    section,
    setDirtySection,
    setMessage,
    setPendingChanges,
    setPendingDivisionNames,
    setPendingSection,
    setPointRules,
    setSaveDestination,
    setSection,
    teams,
    tournament,
  } = ctx

  function requestSave(values: EditValues, divisionNames: string[], rules: PointRules) {
    const before: EditValues = {
      name: tournament.name,
      season: tournament.season || '',
      status: tournament.status,
      start_date: tournament.start_date || '',
      end_date: tournament.end_date || '',
      country: tournament.country || 'Panamá',
      location: tournament.location || '',
      discipline_id: tournament.discipline?.id || '',
      modality_id: tournament.modality?.id || '',
    }
    const labels: Record<keyof EditValues, string> = {
      name: 'Nombre',
      season: 'Temporada',
      status: 'Estado',
      start_date: 'Fecha inicial',
      end_date: 'Fecha final',
      country: 'País',
      location: 'Ciudad',
      discipline_id: 'Disciplina',
      modality_id: 'Modalidad',
    }
    const changes = Object.keys(values).reduce<Record<string, PendingChange>>((current, key) => {
      const field = key as keyof EditValues
      if (before[field] !== values[field])
        current[field] = {
          label: labels[field],
          before: formatEditValue(field, before[field], disciplines, modalities),
          after: formatEditValue(field, values[field], disciplines, modalities),
          beforeValue: before[field] || null,
          afterValue: values[field] || null,
        }
      return current
    }, {})
    if (!values.name.trim() || !values.start_date) return setMessage('Completa el nombre y la fecha de inicio del torneo.')
    if (![rules.win, rules.draw, rules.loss].every((value) => Number.isInteger(value) && value >= 0)) return setMessage('Los puntos deben ser números enteros de 0 o más.')
    const currentRules = pointRules ?? { win: 4, draw: 2, loss: 0 }
    const ruleFields: [keyof PointRules, string][] = [
      ['win', 'Puntos por victoria'],
      ['draw', 'Puntos por empate'],
      ['loss', 'Puntos por derrota'],
    ]
    for (const [key, label] of ruleFields) {
      if (rules[key] !== currentRules[key])
        changes[`points_${key}`] = { label, before: String(currentRules[key]), after: String(rules[key]), beforeValue: String(currentRules[key]), afterValue: String(rules[key]) }
    }
    const currentDivisionNames = data.divisions.map((division) => division.name)
    const divisionChanged =
      currentDivisionNames.length !== divisionNames.length || currentDivisionNames.some((name, index) => normalizeDivisionName(name) !== normalizeDivisionName(divisionNames[index] || ''))
    const selectedNames = new Set(divisionNames.map(normalizeDivisionName))
    const removedDivisions = data.divisions.filter((division) => !selectedNames.has(normalizeDivisionName(division.name)))
    if (
      removedDivisions.some(
        (division) => teams.some((team) => team.division_id === division.id) || matches.some((match) => normalizeDivisionName(match.division_name || '') === normalizeDivisionName(division.name))
      )
    )
      return setMessage('No se puede eliminar una división que ya tiene equipos o partidos vinculados.')
    if (!Object.keys(changes).length && !divisionChanged) return setMessage('No hay cambios nuevos para guardar.')
    if (divisionChanged)
      changes.divisions = {
        label: 'Divisiones',
        before: currentDivisionNames.join(' · ') || 'Sin divisiones',
        after: divisionNames.join(' · ') || 'Sin divisiones',
        beforeValue: null,
        afterValue: null,
      }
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

  const { confirmSave } = createConfirmSave(ctx)

  return {
    requestSave,
    requestSection,
    discardUnsavedChanges,
    saveBeforeNavigate,
    confirmSave,
  }
}
