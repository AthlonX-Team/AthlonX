'use client'

import { useFixturesActions } from './use-fixtures-actions'
import { useFixturesState, type FixturesSectionProps } from './use-fixtures-state'

export type { FixturesSectionProps } from './use-fixtures-state'

// Estado y acciones de la sección de fixtures: generación y edición de cada fecha.
export function useFixturesSection(props: FixturesSectionProps) {
  const state = useFixturesState(props)
  const actions = useFixturesActions(state)
  return { ...state, ...actions }
}

export type FixturesVm = ReturnType<typeof useFixturesSection>
export type FixtureGroup = FixturesVm['fixtureGroups'][number]
