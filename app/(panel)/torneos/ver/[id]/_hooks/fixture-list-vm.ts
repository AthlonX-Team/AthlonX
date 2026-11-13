import type { createFixtureDateActions } from '../_actions/fixture-date-actions'
import type { createFixtureDerived } from '../_actions/fixture-list-derived'
import type { createFixturePrint } from '../_actions/fixture-print'
import type { createFixtureRecessActions } from '../_actions/fixture-match-actions'
import type { useFixtureListState } from './use-fixture-list-state'

// Estado y acciones de la lista de fixtures ya unidos: lo que leen sus piezas.
export type FixtureListVm = ReturnType<typeof useFixtureListState> &
  ReturnType<typeof createFixtureDerived> &
  ReturnType<typeof createFixtureRecessActions> &
  ReturnType<typeof createFixtureDateActions> &
  ReturnType<typeof createFixturePrint>
