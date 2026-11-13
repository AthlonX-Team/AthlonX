'use client'

import { AlertTriangle, CalendarDays, ChevronRight, Clock } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { useTeamTournaments } from '../team-callups-panel'
import { Badge, BadgeTone, Card, CardHeader, EmptyState, Notice, SkeletonRows } from './ui'
import { CallupRow, MAX_DATES, Jornada, statusOf, time } from './team-callups-helpers'
import { JornadaCard } from './jornada-card'

export function TeamCallupsCard({ teamId, teamName }: { teamId: string; teamName: string }) {
  const { tournaments, loading, error } = useTeamTournaments(teamId, teamName)
  const [callups, setCallups] = useState<CallupRow[]>([])
  const [rules, setRules] = useState<Record<string, number>>({})
  const [fixtureDeadlines, setFixtureDeadlines] = useState<Record<string, string | null>>({})
  const [extraError, setExtraError] = useState('')
  const tournamentIds = tournaments.map((tournament) => tournament.id).join(',')

  useEffect(() => {
    if (!supabase || !tournamentIds) return
    let active = true
    const ids = tournamentIds.split(',')
    void Promise.all([
      supabase.from('tournament_fixture_callups').select('fixture_id, division_id, status, deadline_at').eq('team_id', teamId).in('tournament_id', ids),
      supabase.from('tournament_callup_rules').select('tournament_id, lock_hours_before').in('tournament_id', ids),
      supabase.from('fixtures').select('id, callup_deadline_at').in('tournament_id', ids),
    ]).then(([callupResult, ruleResult, fixtureResult]) => {
      if (!active) return
      setCallups((callupResult.data ?? []) as CallupRow[])
      setRules(Object.fromEntries(((ruleResult.data ?? []) as Array<{ tournament_id: string; lock_hours_before: number }>).map((rule) => [rule.tournament_id, rule.lock_hours_before])))
      setFixtureDeadlines(Object.fromEntries(((fixtureResult.data ?? []) as Array<{ id: string; callup_deadline_at: string | null }>).map((fixture) => [fixture.id, fixture.callup_deadline_at])))
      setExtraError(callupResult.error?.message || '')
    })
    return () => {
      active = false
    }
  }, [teamId, tournamentIds])

  const jornadas = useMemo(() => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const list: Jornada[] = []
    for (const tournament of tournaments) {
      const lockHours = rules[tournament.id] ?? 24
      const teamMatches = tournament.matches.filter((match) => match.local_team_id === teamId || match.visitor_team_id === teamId)
      const fixtureIds = [...new Set(teamMatches.map((match) => match.fixture_id))]
      for (const fixtureId of fixtureIds) {
        const own = teamMatches.filter((match) => match.fixture_id === fixtureId)
        const first = own[0]
        const calendarDate = first.calendar_date
        if (calendarDate && new Date(`${calendarDate}T12:00:00`) < today) continue
        const times = tournament.matches
          .filter((match) => match.fixture_id === fixtureId)
          .map((match) => match.scheduled_time)
          .filter((value): value is string => Boolean(value))
          .sort()
        const fixtureCallups = callups.filter((callup) => callup.fixture_id === fixtureId)
        const explicit = fixtureCallups.find((callup) => callup.deadline_at)?.deadline_at || fixtureDeadlines[fixtureId]
        const base = calendarDate || tournament.start_date
        const deadline = explicit ? new Date(explicit) : base ? new Date(new Date(`${base}T${(times[0] || '23:59:59').slice(0, 8)}`).getTime() - lockHours * 3600000) : null
        const divisionNames = [...new Set(own.map((match) => match.division_name).filter((name): name is string => Boolean(name)))]
        const divisions = divisionNames.map((name) => {
          const division = tournament.divisions.find((item) => item.name === name)
          return {
            id: division?.id || name,
            name,
            status: statusOf(
              fixtureCallups.find((callup) => callup.division_id === division?.id),
              deadline && !Number.isNaN(deadline.getTime()) ? deadline : null
            ),
          }
        })
        list.push({
          key: `${tournament.id}-${fixtureId}`,
          href: `/equipo/convocatoria?torneo=${tournament.id}&partido=${first.id}`,
          tournamentName: tournament.name,
          dateNumber: first.date_number,
          calendarDate,
          deadline: deadline && !Number.isNaN(deadline.getTime()) ? deadline : null,
          divisions,
        })
      }
    }
    return list.sort((a, b) => (a.calendarDate || '9999').localeCompare(b.calendarDate || '9999') || a.dateNumber - b.dateNumber).slice(0, MAX_DATES)
  }, [tournaments, callups, rules, fixtureDeadlines, teamId])

  return (
    <Card labelledBy="convocatorias-titulo" className="space-y-4">
      <CardHeader
        id="convocatorias-titulo"
        title="Convocatorias"
        subtitle={loading ? 'Cargando…' : jornadas.length ? `${jornadas.length} ${jornadas.length === 1 ? 'próxima fecha' : 'próximas fechas'}` : 'Sin fechas próximas'}
      />
      {loading ? (
        <SkeletonRows count={2} />
      ) : error ? (
        <Notice tone="danger" icon={AlertTriangle}>
          {error}
        </Notice>
      ) : jornadas.length ? (
        <div className="space-y-3">
          {jornadas.map((jornada) => (
            <JornadaCard key={jornada.key} jornada={jornada} />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={CalendarDays}
          title="No hay convocatorias pendientes"
          description="Cuando el equipo tenga fechas programadas en un torneo, aquí podrás preparar la lista de cada jornada."
        />
      )}
      {extraError && (
        <Notice tone="warning" icon={AlertTriangle}>
          {extraError}
        </Notice>
      )}
    </Card>
  )
}
