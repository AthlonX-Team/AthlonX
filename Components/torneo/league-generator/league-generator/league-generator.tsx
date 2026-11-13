'use client'

import { Card, CardHeader } from '../../../mi-equipo/ui'
import { leagueFormats } from '../../../../lib/league'
import { ReadOnlyField } from '../read-only-field'
import { LeagueConfigCard } from './league-config-card'
import { LeaguePlayoffsCard } from './league-playoffs-card'
import { LeaguePreviewCard } from './league-preview-card'
import { useLeagueGenerator, type LeagueGeneratorProps } from './use-league-generator'

export function LeagueGenerator(props: LeagueGeneratorProps) {
  const vm = useLeagueGenerator(props)
  const { settings, teamCount, perTeam, totalLeague, pool } = vm
  return (
    <div className="space-y-5">
      <Card labelledBy="league-format">
        <CardHeader
          id="league-format"
          title="Formato de juego"
          subtitle={`${teamCount} equipos · cada equipo juega ${perTeam} partido${perTeam === 1 ? '' : 's'} de liga · ${totalLeague} partidos en total, ${pool.length} por programar`}
        />
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <ReadOnlyField label="Formato" value={leagueFormats[settings.format]} />
          <ReadOnlyField label="Vueltas" value={settings.legs === 1 ? '1 vuelta' : `${settings.legs} vueltas`} />
          {settings.format === 'league_playoffs' && (
            <ReadOnlyField
              label="Fase final"
              value={({ 8: 'Cuartos, semis y final (8)', 4: 'Semifinales y final (4)', 2: 'Final directa (2)' } as Record<number, string>)[settings.playoffTeams] ?? String(settings.playoffTeams)}
            />
          )}
        </div>
        <div className="mt-5">{props.modePicker}</div>
      </Card>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
        <LeagueConfigCard vm={vm} />
        <LeaguePreviewCard vm={vm} onOpenCalendar={props.onOpenCalendar} />
      </div>

      {settings.format === 'league_playoffs' && <LeaguePlayoffsCard vm={vm} />}
    </div>
  )
}
