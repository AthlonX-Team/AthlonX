'use client'

import { Card, CardHeader } from './mi-equipo/ui'
import { LeagueGenerator } from './torneo/league-generator'
import { TournamentKnockoutBracket } from './tournament-knockout-bracket/tournament-knockout-bracket'
import { TournamentModePicker } from './tournament-mode-picker'
import { useTournamentFixtureGenerator, type TournamentFixtureGeneratorProps } from './use-tournament-fixture-generator'

export type { TournamentFixtureGeneratorProps } from './use-tournament-fixture-generator'

export function TournamentFixtureGenerator(props: TournamentFixtureGeneratorProps) {
  const { tournamentId, tournamentName, tournamentStatus, discipline, teams, matches, stageByFixture, leagueSettings, adjustments, startDate, canManage, onQueueSchedule, onOpenCalendar } = props
  const vm = useTournamentFixtureGenerator(props)
  const modePicker = <TournamentModePicker mode={vm.mode} setMode={vm.setMode} knockout={vm.knockout} copy={vm.copy} />

  // Fútbol por llave (5 vs 5 y 8 vs 8) y baloncesto 3x3: la llave tiene su propio flujo de generación.
  if (vm.knockout)
    return (
      <div className="space-y-5">
        <div className="ax-v2">
          <Card labelledBy="generator-title">
            <CardHeader
              id="generator-title"
              size="lg"
              title="Generar llave"
              subtitle={
                 `${tournamentName} · ${vm.teamCount} equipo${vm.teamCount === 1 ? '' : 's'} inscrito${vm.teamCount === 1 ? '' : 's'}` +
                 (tournamentStatus === 'finished' ? ' · torneo finalizado' : '')
               }
            />
            <div className="mt-5">{modePicker}</div>
          </Card>
        </div>
        <div>
          <TournamentKnockoutBracket
            tournamentId={tournamentId}
            teams={teams}
            matches={matches}
            events={vm.events}
            canManage={canManage}
            footballKnockout
            discipline={discipline}
            tournamentName={tournamentName}
            generationMode={vm.mode}
          />
        </div>
      </div>
    )

  // Ligas: todos contra todos y liga con fase final.
  return (
    <div className="ax-v2">
      <LeagueGenerator
        mode={vm.mode}
        modePicker={modePicker}
        divisions={vm.divisionRows}
        teams={teams}
        matches={matches}
        stageByFixture={stageByFixture}
        settings={leagueSettings}
        adjustments={adjustments}
        startDate={startDate}
        canManage={canManage}
        onQueue={onQueueSchedule}
        onOpenCalendar={onOpenCalendar}
      />
    </div>
  )
}
