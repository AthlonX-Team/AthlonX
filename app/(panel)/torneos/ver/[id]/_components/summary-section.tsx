'use client'

import { CalendarDays } from 'lucide-react'
import { Button, Card, CardHeader, EmptyState } from '../../../../../../Components/mi-equipo/ui'
import { DivisionWinners } from '../../../../../../Components/torneo/standings'
import { MatchHighlight } from './match-highlight'
import { MatchRow, getFeaturedMatch } from './match-row'
import { Division, Match, MatchEvent, MatchEventCorrection, RosterEntry, Tournament, TournamentFixtureDate, TournamentTeam } from '../_lib/types'

export function SummarySection({
  tournament,
  divisions,
  teams,
  matches,
  events,
  corrections,
  rosters,
  onOpenFixtures,
  directKnockout,
  canManage,
}: {
  tournament: Tournament
  divisions: Division[]
  teams: TournamentTeam[]
  matches: Match[]
  events: MatchEvent[]
  corrections: MatchEventCorrection[]
  rosters: RosterEntry[]
  onOpenFixtures: () => void
  directKnockout: boolean
  canManage: boolean
}) {
  const featuredMatch = getFeaturedMatch(matches)
  // El partido destacado de básquet aún no tiene controles propios; se muestra en la pestaña Partidos.
  const isBasketballTournament = tournament.discipline?.code === 'baloncesto'
  const uniqueTeamCount = new Set(teams.map((team) => team.id)).size
  const upcoming = matches
    .filter((match) => match.status === 'scheduled' && match.id !== featuredMatch?.id)
    .sort((left, right) => left.date_number - right.date_number || (left.scheduled_time || '').localeCompare(right.scheduled_time || ''))
    .slice(0, 5)
  const recent = matches
    .filter((match) => match.status === 'finished' && match.id !== featuredMatch?.id)
    .sort((left, right) => right.date_number - left.date_number || (right.scheduled_time || '').localeCompare(left.scheduled_time || ''))
    .slice(0, 5)
  const facts = [
    ['Tipo', tournament.is_quick ? 'Torneo rápido · por invitación o equipos creados aquí' : 'Oficial · solo por invitación'],
    ['Organiza', tournament.organization?.name || tournament.organizer_team?.name || 'Torneo independiente'],
    ['Disciplina', [tournament.discipline?.name, tournament.modality?.name].filter(Boolean).join(' · ') || 'No especificada'],
    ['Divisiones', divisions.map((division) => division.name).join(' · ') || 'Sin divisiones'],
    ['Participación', `${uniqueTeamCount} equipos · ${matches.length} partidos`],
  ]
  const list = (title: string, id: string, rows: Match[], empty: string) => (
    <Card labelledBy={id}>
      <CardHeader id={id} title={title} />
      {rows.length ? (
        <div className="mt-3 space-y-0.5">
          {rows.map((match) => (
            <MatchRow key={match.id} match={match} selected={false} onPreview={onOpenFixtures} />
          ))}
        </div>
      ) : (
        <p className="mt-3 text-[13px] text-[var(--ax-muted)]">{empty}</p>
      )}
    </Card>
  )
  return (
    <div className="ax-v2 space-y-5">
      <DivisionWinners tournament={tournament} teams={teams} matches={matches} />
      {featuredMatch ? (
        isBasketballTournament ? null : (
          <MatchHighlight
            match={featuredMatch}
            events={events.filter((event) => event.match_id === featuredMatch.id)}
            corrections={corrections.filter((correction) => correction.match_id === featuredMatch.id)}
            rosters={rosters}
          />
        )
      ) : (
        <Card>
          <EmptyState
            icon={CalendarDays}
            title="Aún no hay partidos"
            description={directKnockout ? 'La llave todavía no se ha generado.' : 'Todavía no se ha generado el fixture.'}
            action={
              canManage ? (
                <Button variant="primary" onClick={onOpenFixtures}>
                  {directKnockout ? 'Generar llave' : 'Generar fixture'}
                </Button>
              ) : undefined
            }
          />
        </Card>
      )}
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,340px)]">
        <div className="space-y-5">
          {list('Próximos partidos', 'summary-upcoming', upcoming, 'No hay partidos programados.')}
          {list('Últimos resultados', 'summary-recent', recent, 'Todavía no hay resultados.')}
        </div>
        <Card labelledBy="summary-facts">
          <CardHeader id="summary-facts" title="Datos del torneo" />
          <dl className="mt-3 divide-y divide-[var(--ax-line)]">
            {facts.map(([label, value]) => (
              <div key={label} className="py-2.5">
                <dt className="text-xs text-[var(--ax-muted)]">{label}</dt>
                <dd className="mt-0.5 text-sm font-medium text-[var(--ax-text)]">{value}</dd>
              </div>
            ))}
          </dl>
        </Card>
      </div>
    </div>
  )
}

export function formatTournamentFixtureDateLabel(fixture: TournamentFixtureDate) {
  const dateLabel = fixture.calendarDate ? new Intl.DateTimeFormat('es-PA', { day: 'numeric', month: 'short' }).format(new Date(`${fixture.calendarDate}T12:00:00`)) : ''
  return `Fecha ${fixture.dateNumber}${dateLabel ? ` · ${dateLabel}` : ''}`
}
