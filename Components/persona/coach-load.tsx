'use client'

import { ClipboardList, Info } from 'lucide-react'
import Link from 'next/link'
import type { AccountContext } from '../../lib/account-contexts/types'
import { Button, Card, CardHeader, EmptyState, Notice, Segment } from '../mi-equipo/ui'
import { SurveyResults } from './survey-results/survey-results'
import { SurveyBuilder } from './load/survey-builder'
import { SurveyList } from './load/survey-list'
import { TeamSummary } from './load/team-summary'
import { useCoachLoad } from './load/use-coach-load'

// Gestión de carga del entrenador (Pro). Crea encuestas fijas (automáticas) o no fijas (una vez) y revisa sus respuestas.
export function CoachLoad({ teams }: { teams: AccountContext[] }) {
  const vm = useCoachLoad(teams)

  if (teams.length === 0)
    return (
      <Card>
        <EmptyState icon={ClipboardList} title="Sin equipos como entrenador" description="Aquí aparece la carga de los equipos que diriges." />
      </Card>
    )

  return (
    <div className="grid gap-4">
      {vm.error && (
        <Notice tone="danger" icon={Info}>
          {vm.error}
        </Notice>
      )}
      {vm.message && (
        <Notice tone="success" icon={Info}>
          {vm.message}
        </Notice>
      )}
      <div className="flex flex-wrap gap-2">
        {teams.map((t) => (
          <Segment key={t.teamId} active={t.teamId === vm.teamId} label={t.name} onClick={() => vm.setTeamId(t.teamId as string)} />
        ))}
      </div>

      <Card>
        <CardHeader
          id="encuestas"
          title="Encuestas del equipo"
          subtitle={vm.surveys.length ? `${vm.surveys.length} creadas` : undefined}
          actions={
            <Button variant="primary" onClick={() => (vm.creating ? vm.closeBuilder() : vm.abrirNueva())}>
              {vm.creating ? 'Cerrar' : 'Generar encuesta'}
            </Button>
          }
        />
        {vm.upgrade && vm.pro === false && (
          <div className="mt-4">
            <Notice tone="neutral" icon={Info}>
              Para generar encuestas necesitas el plan Entrenador Pro.{' '}
              <Link href="/planes#personas" className="font-semibold text-[var(--ax-accent-text)] underline-offset-4 hover:underline">
                Mejora tu plan
              </Link>
              .
            </Notice>
          </div>
        )}
        {vm.creating && <SurveyBuilder vm={vm} />}
        {!vm.creating && <SurveyList vm={vm} />}
      </Card>

      {vm.load && <TeamSummary load={vm.load} />}

      {vm.openSurvey && !vm.creating && <SurveyResults surveyId={vm.openSurvey} teamName={teams.find((t) => t.teamId === vm.teamId)?.name ?? ''} />}
    </div>
  )
}
