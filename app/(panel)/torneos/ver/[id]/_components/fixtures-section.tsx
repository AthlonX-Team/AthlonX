'use client'

import { useFixturesSection, type FixturesSectionProps } from '../_hooks/use-fixtures-section'
import { FixturesCalendar } from './fixtures-calendar'
import { FixturesDeleteDialog } from './fixtures-delete-dialog'
import { FixturesGeneratorPanel } from './fixtures-generator-panel'
import { FixturesPrintSheet } from './fixtures-print-sheet'
import { FixturesToolbar } from './fixtures-toolbar'

// Sección de fixtures del torneo: generar fechas, editarlas, eliminarlas e imprimirlas.
export function FixturesSection(props: FixturesSectionProps) {
  const vm = useFixturesSection(props)
  return (
    <>
      <div className="pt-6 print:hidden">
        <FixturesToolbar vm={vm} />
        <FixturesGeneratorPanel vm={vm} />
        <FixturesCalendar vm={vm} />
      </div>
      <FixturesDeleteDialog vm={vm} />
      {vm.printTarget !== null && <FixturesPrintSheet vm={vm} />}
    </>
  )
}
