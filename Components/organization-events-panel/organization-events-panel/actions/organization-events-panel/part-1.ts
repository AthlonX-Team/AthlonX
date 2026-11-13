import type { useOrganizationeventspanelState } from '../../_hooks/use-organization-events-panel-state';

export function createOrganizationeventspanelPart1(ctx: ReturnType<typeof useOrganizationeventspanelState>) {
  const { disciplines, disciplineId, modalities, modalityId, modalityRules } = ctx

  const availableModalities = modalities.filter((modality) => modality.discipline_id === disciplineId)
  const selectedDiscipline = disciplines.find((discipline) => discipline.id === disciplineId)
  const selectableModalities = availableModalities.filter(
      (modality) => selectedDiscipline?.code === 'futbol'
        ? modality.code === 'futbol-8'
        : selectedDiscipline?.code === 'baloncesto' ? modality.code === '3x3'
        : !['futbol-7', 'futbol-11'].includes(modality.code),
    )
  const selectedModality = modalities.find((modality) => modality.id === modalityId)
  const selectedRule = modalityRules.find((rule) => rule.modality_id === modalityId)
  const isFootball = selectedDiscipline?.code === 'futbol'
  const isFootball8 = isFootball && selectedModality?.code === 'futbol-8'
  const isBasketball3 = selectedDiscipline?.code === 'baloncesto' && selectedModality?.code === '3x3'
  const isRugby = selectedDiscipline?.code === 'rugby'

  return {
    availableModalities,
    selectedDiscipline,
    selectableModalities,
    selectedModality,
    selectedRule,
    isFootball,
    isFootball8,
    isBasketball3,
    isRugby,
  }
}
