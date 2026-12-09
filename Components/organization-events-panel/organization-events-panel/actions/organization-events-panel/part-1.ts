import { isFootballBracketModality } from '../../../../../lib/football-knockout'
import type { useOrganizationeventspanelState } from '../../_hooks/use-organization-events-panel-state'

export function createOrganizationeventspanelPart1(ctx: ReturnType<typeof useOrganizationeventspanelState>) {
  const { disciplines, disciplineId, modalities, modalityId, modalityRules } = ctx

  const availableModalities = modalities.filter((modality) => modality.discipline_id === disciplineId)
  const selectedDiscipline = disciplines.find((discipline) => discipline.id === disciplineId)
  const selectableModalities = availableModalities.filter((modality) =>
    selectedDiscipline?.code === 'futbol' ? isFootballBracketModality(modality.code) : selectedDiscipline?.code === 'baloncesto' ? modality.code === '3x3' : !['futbol-7', 'futbol-11'].includes(modality.code)
  )
  const selectedModality = modalities.find((modality) => modality.id === modalityId)
  const selectedRule = modalityRules.find((rule) => rule.modality_id === modalityId)
  const isFootball = selectedDiscipline?.code === 'futbol'
  // Fútbol 5 vs 5 y 8 vs 8: misma llave; las reglas cambian según la modalidad elegida.
  const isFootballKnockout = isFootball && isFootballBracketModality(selectedModality?.code)
  const isBasketball3 = selectedDiscipline?.code === 'baloncesto' && selectedModality?.code === '3x3'
  const isRugby = selectedDiscipline?.code === 'rugby'

  return {
    availableModalities,
    selectedDiscipline,
    selectableModalities,
    selectedModality,
    selectedRule,
    isFootball,
    isFootballKnockout,
    isBasketball3,
    isRugby,
  }
}
