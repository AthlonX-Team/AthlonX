import type { useFixturesState } from './use-fixtures-state'
import type { createFixturesDeleteFixture } from '../_actions/fixtures/delete-fixture'
import type { createFixturesGenerate } from '../_actions/fixtures/generate'
import type { createFixturesManualMatch } from '../_actions/fixtures/manual-match'
import type { createFixturesMatchEdit } from '../_actions/fixtures/match-edit'
import type { createFixturesSaveAndPrint } from '../_actions/fixtures/save-print'

// Objeto con el estado y las acciones de la pestaña de fixtures.
export type FixturesVm = ReturnType<typeof useFixturesState> &
  ReturnType<typeof createFixturesDeleteFixture> &
  ReturnType<typeof createFixturesGenerate> &
  ReturnType<typeof createFixturesManualMatch> &
  ReturnType<typeof createFixturesMatchEdit> &
  ReturnType<typeof createFixturesSaveAndPrint>
