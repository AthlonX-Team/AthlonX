'use client'

import { useEffect, useState } from 'react'
import { supabase } from '../../../lib/supabase'
import { StandingAdjustment, StandingsMatch, StandingsTeam, StandingsTournament } from './types'
import { calculateDivisionRows } from './utils'

export function DivisionWinners({ tournament, teams, matches }: { tournament: StandingsTournament; teams: StandingsTeam[]; matches: StandingsMatch[] }) {
  const [adjustments, setAdjustments] = useState<StandingAdjustment[]>([])
  const [tiebreakers, setTiebreakers] = useState<string[]>([])
  const [pointValues, setPointValues] = useState<{ win: number; draw: number; loss: number } | null>(null)

  useEffect(() => {
    if (!supabase || tournament.status !== 'finished') return
    let active = true
    void (async () => {
      const [{ data: settings }, { data: rules }, { data: rows }] = await Promise.all([
        supabase.from('tournament_competition_settings').select('points_for_win, points_for_draw, points_for_loss').eq('tournament_id', tournament.id).maybeSingle(),
        tournament.modality?.id ? supabase.from('sport_modality_rules').select('tiebreakers').eq('modality_id', tournament.modality.id).maybeSingle() : Promise.resolve({ data: null }),
        supabase.from('tournament_standing_adjustments').select('division_id, team_id, points_adjustment, reason').eq('tournament_id', tournament.id),
      ])
      if (!active) return
      if (settings?.points_for_win != null) setPointValues({ win: settings.points_for_win, draw: settings.points_for_draw ?? 0, loss: settings.points_for_loss ?? 0 })
      setTiebreakers(Array.isArray(rules?.tiebreakers) ? rules.tiebreakers : [])
      setAdjustments((rows ?? []) as StandingAdjustment[])
    })()
    return () => {
      active = false
    }
  }, [tournament.id, tournament.modality?.id, tournament.status])

  if (tournament.status !== 'finished') return null
  const isFootball = tournament.discipline?.code === 'futbol'
  const points = pointValues ?? (isFootball ? { win: 3, draw: 1, loss: 0 } : { win: 4, draw: 2, loss: 0 })
  const divisions = Array.from(new Map(teams.map((team) => [team.division_id, team.division_name])).entries())
  const winners = divisions.flatMap(([divisionId, divisionName]) => {
    const first = calculateDivisionRows({ teams, matches, divisionId, adjustments, tiebreakers, points })[0]
    return first ? [{ divisionId, divisionName, row: first }] : []
  })
  if (!winners.length) return null

  return (
    <section className="ax-v2 rounded-[20px] border border-[var(--ax-accent-line)] bg-[var(--ax-surface)] p-5 sm:p-6">
      <p className="text-[11px] font-bold uppercase tracking-[.12em] text-[var(--ax-accent-text)]">Torneo finalizado</p>
      <h3 className="mt-1.5 font-display text-2xl uppercase leading-none tracking-[.02em] text-[var(--ax-text)]">Ganadores por división</h3>
      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {winners.map(({ divisionId, divisionName, row }) => (
          <div key={divisionId} className="rounded-[14px] border border-[var(--ax-line)] bg-[var(--ax-surface-raised)] p-4">
            <p className="text-[11px] font-bold uppercase tracking-[.1em] text-[var(--ax-muted)]">{divisionName}</p>
            <div className="mt-2 flex items-center gap-3">
              <span className={'flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface)] ' +
                'text-sm font-bold text-[var(--ax-text)]'}>
                {row.team.logo_url ? <img src={row.team.logo_url} alt="" className="h-full w-full object-cover" /> : row.team.name.slice(0, 1).toUpperCase()}
              </span>
              <div className="min-w-0">
                <p className="truncate font-semibold text-[var(--ax-text)]">{row.team.name}</p>
                <p className="mt-0.5 text-xs text-[var(--ax-muted)]">
                  {row.totalPoints} pts · {row.wins} G · {row.draws} E · {row.losses} P
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
