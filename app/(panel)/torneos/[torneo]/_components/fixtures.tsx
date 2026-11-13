'use client'

import { Plus, Trash2, FileDown } from 'lucide-react'
import { StyledSelect } from '../../../../../Components/styled-select'
import { Empty } from './empty'
import { FixtureDate, FixtureMatch, Team } from './types'
import { calendarDateForFixture, calendarDateLabel } from './utils-2'
import { timeLabel } from './utils'
import { createFixturesGenerate } from '../_actions/fixtures/generate'
import { createFixturesManualMatch } from '../_actions/fixtures/manual-match'
import { createFixturesMatchEdit } from '../_actions/fixtures/match-edit'
import { createFixturesDeleteFixture } from '../_actions/fixtures/delete-fixture'
import { createFixturesSaveAndPrint } from '../_actions/fixtures/save-print'
import { FixturesHeader } from './fixtures/fixtures-header'
import { FixturesAdminControls } from './fixtures/fixtures-admin-controls'
import { FixturesList } from './fixtures/fixtures-list'
import { FixturesPrintModal } from './fixtures/fixtures-print-modal'
import { useFixturesState } from '../_hooks/use-fixtures-state'
import { useFixturesSync } from '../_hooks/use-fixtures-sync'

export function Fixtures({
  tournamentId,
  startDate,
  teams,
  divisions,
  matches,
  fixtureDates: initialFixtureDates,
  canManage,
}: {
  tournamentId?: string
  startDate?: string
  teams: Team[]
  divisions: string[]
  matches: FixtureMatch[]
  fixtureDates: FixtureDate[]
  canManage: boolean
}) {
  const estado = useFixturesState({ tournamentId, startDate, teams, matches, divisions, initialFixtureDates, canManage })
  const {
    fixtureMatches,
    setFixtureMatches,
    fixtureRecords,
    setFixtureRecords,
    mode,
    setMode,
    totalDates,
    setTotalDates,
    matchesPerDate,
    setMatchesPerDate,
    selectedDivision,
    setSelectedDivision,
    manualDate,
    setManualDate,
    manualLocal,
    setManualLocal,
    manualVisitor,
    setManualVisitor,
    manualTime,
    setManualTime,
    busy,
    setBusy,
    message,
    setMessage,
    error,
    setError,
    printDate,
    setPrintDate,
    divisionTeams,
    fixtureDateMap,
    fixtureDates,
    lockedDates,
    printableMatches,
  } = estado

  const r0 = createFixturesGenerate({ ...estado })
  const r1 = createFixturesManualMatch({ ...estado, ...r0 })
  const r2 = createFixturesMatchEdit({ ...estado, ...r0, ...r1 })
  const r3 = createFixturesDeleteFixture({ ...estado, ...r0, ...r1, ...r2 })
  const r4 = createFixturesSaveAndPrint({ ...estado, ...r0, ...r1, ...r2, ...r3 })
  const todo = { ...estado, ...r0, ...r1, ...r2, ...r3, ...r4 }
  useFixturesSync(todo)
  const { addManualMatch, deleteFixture, deleteMatch, generateAutomatic, openManualMatch, printFixture, setFixtureSaved, updateFixtureDate, updateMatchTime } = todo

  return (
    <>
      <section className="mt-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 print:hidden">
        <FixturesHeader vm={todo} />

        <FixturesAdminControls vm={todo} />

        {error && (
          <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm font-semibold text-red-700">
            {error}
          </p>
        )}
        {message && (
          <p role="status" className="mt-4 rounded-lg bg-[#e9fbd0] p-3 text-sm font-semibold text-[#365e00]">
            {message}
          </p>
        )}

        <FixturesList vm={todo} />
      </section>

      <FixturesPrintModal vm={todo} />
    </>
  )
}
