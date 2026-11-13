'use client'

import { CircleAlert, Trophy } from 'lucide-react'
import { Badge, Button, Card, CardHeader, Notice } from '../../../mi-equipo/ui'
import { RugbyOvertimePanel } from '../../../rugby-overtime-panel/rugby-overtime-panel/rugby-overtime-panel'
import type { LeagueVm } from './use-league-generator'

// Fase final: tabla por división, empates de semifinal y botones para generar cada ronda.
export function LeaguePlayoffsCard({ vm }: { vm: LeagueVm }) {
  const { settings, quarters, semis, finals, pendingLeague, standingsByDivision, tiedSemis, quarterPairings, semiPairings, finalPairings } = vm
  return (
    <Card labelledBy="league-playoffs">
      <CardHeader
        id="league-playoffs"
        title="Fase final"
        subtitle={
          settings.playoffTeams === 8
            ? 'Cuartos: 1.º vs 8.º, 2.º vs 7.º, 3.º vs 6.º, 4.º vs 5.º. Semifinales: ganadores. Final: ganadores de semifinal.'
            : settings.playoffTeams === 4
              ? 'Semifinales: 1.º contra 4.º y 2.º contra 3.º. La final la juegan los ganadores.'
              : 'Final directa entre el 1.º y el 2.º de la tabla.'
        }
      />
      <div className="mt-4 space-y-4">
        {pendingLeague > 0 && (
          <Notice tone="warning" icon={CircleAlert}>
            Faltan {pendingLeague} partido{pendingLeague === 1 ? '' : 's'} de liga por jugar o programar: la tabla todavía puede cambiar.
          </Notice>
        )}
        <div className="grid gap-3 md:grid-cols-2">
          {standingsByDivision.map((division) => (
            <div key={division.id} className="rounded-[14px] border border-[var(--ax-line)] p-3">
              <p className="text-sm font-semibold text-[var(--ax-text)]">{division.name}</p>
              <ol className="mt-2 space-y-1">
                {division.rows.slice(0, settings.playoffTeams).map((row, index) => (
                  <li key={row.teamId} className="flex items-center gap-2 text-[13px]">
                    <span className="w-5 font-semibold tabular-nums text-[var(--ax-accent-text)]">{index + 1}</span>
                    <span className="min-w-0 flex-1 truncate text-[var(--ax-text)]">{vm.teamName(row.teamId)}</span>
                    <span className="tabular-nums text-[var(--ax-muted)]">{row.points} pts</span>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
        {tiedSemis.map((match) => {
          const localTeam = match.local_team_id ? { id: match.local_team_id, name: vm.teamName(match.local_team_id) } : null
          const visitorTeam = match.visitor_team_id ? { id: match.visitor_team_id, name: vm.teamName(match.visitor_team_id) } : null
          return (
            <RugbyOvertimePanel
              key={match.id}
              match={match}
              localTeam={localTeam}
              visitorTeam={visitorTeam}
              onOvertimeFinished={async () => {
                // Refresh the component to reflect the finished overtime
                // This will be handled by the parent component that renders the league-generator
              }}
            />
          )
        })}
        <div className="flex flex-wrap gap-2">
          {settings.playoffTeams === 8 && !quarters.length && (
            <Button variant="primary" icon={Trophy} disabled={!quarterPairings.length} onClick={() => vm.queue(vm.playoffSchedule('quarterfinal', quarterPairings), 'Cuartos de final')}>
              Generar cuartos
            </Button>
          )}
          {settings.playoffTeams === 4 && !semis.length && (
            <Button variant="primary" icon={Trophy} disabled={!semiPairings.length} onClick={() => vm.queue(vm.playoffSchedule('semifinal', semiPairings), 'Semifinales')}>
              Generar semifinales
            </Button>
          )}
          {settings.playoffTeams === 8 && !semis.length && quarters.length > 0 && (
            <Button variant="primary" icon={Trophy} disabled={!semiPairings.length} onClick={() => vm.queue(vm.playoffSchedule('semifinal', semiPairings), 'Semifinales')}>
              Generar semifinales
            </Button>
          )}
          {!finals.length && (settings.playoffTeams === 2 || semis.length > 0) && (
            <Button variant="primary" icon={Trophy} disabled={!finalPairings.length} onClick={() => vm.queue(vm.playoffSchedule('final', finalPairings), 'Final')}>
              Generar final
            </Button>
          )}
          {finals.length > 0 && <Badge tone="success">Final programada</Badge>}
        </div>
        <p className="text-xs text-[var(--ax-muted)]">
          Usa el día, la hora y los tiempos de &ldquo;Partidos y horarios&rdquo;, con las canchas del torneo. Los cuartos, semifinales y la final no suman en la tabla.
        </p>
      </div>
    </Card>
  )
}
