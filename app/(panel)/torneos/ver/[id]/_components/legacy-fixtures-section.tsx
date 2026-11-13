'use client'

import { useLegacyFixturesSection, type LegacyFixturesSectionProps } from '../_hooks/use-legacy-fixtures-section'
import { LegacyFixturesCalendar } from './legacy-fixtures-calendar'
import { LegacyFixturesDates } from './legacy-fixtures-dates'
import { LegacyFixturesGeneratorPanel } from './legacy-fixtures-generator-panel'
import { LegacyFixturesPrintSheet } from './legacy-fixtures-print-sheet'
import { LegacyFixturesTeamPanel } from './legacy-fixtures-team-panel'
import { LegacyFixturesToolbar } from './legacy-fixtures-toolbar'

// Sección de fixtures en su versión anterior: generar, gestionar y revisar las fechas.
export function LegacyFixturesSection(props: LegacyFixturesSectionProps) {
  const vm = useLegacyFixturesSection(props)
  return (
    <>
      <div className="pt-6 print:hidden">
        <LegacyFixturesToolbar vm={vm} />
        <LegacyFixturesGeneratorPanel vm={vm} />
        <LegacyFixturesDates vm={vm} />
        <LegacyFixturesTeamPanel vm={vm} />
        <LegacyFixturesCalendar vm={vm} />
      </div>
      {vm.printTarget !== null && <LegacyFixturesPrintSheet vm={vm} />}
    </>
  )
}
