'use client'

import { CalendarDays, ChevronDown } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Badge, Button, Card, CardHeader, cx, EmptyState } from '../../../../../../Components/mi-equipo/ui'
import { MatchHighlight } from './match-highlight'
import { MatchRow, getFeaturedMatch } from './match-row'
import { Match, MatchEvent, MatchEventCorrection, RosterEntry } from '../_lib/types'

export function MatchesSection({
  matches,
  dates,
  events,
  corrections,
  rosters,
  onOpenFixtures,
  canManage,
}: {
  matches: Match[]
  dates: number[]
  events: MatchEvent[]
  corrections: MatchEventCorrection[]
  rosters: RosterEntry[]
  onOpenFixtures: () => void
  canManage: boolean
}) {
  const featuredMatch = getFeaturedMatch(matches)
  const [selectedMatchId, setSelectedMatchId] = useState(featuredMatch?.id || '')
  const selectedMatch = matches.find((match) => match.id === selectedMatchId) || featuredMatch || null
  const [openDate, setOpenDate] = useState<number | null>(selectedMatch?.date_number ?? dates[0] ?? null)
  useEffect(() => {
    if (selectedMatch && !matches.some((match) => match.id === selectedMatch.id)) setSelectedMatchId(featuredMatch?.id || '')
  }, [featuredMatch, matches, selectedMatch])
  return (
    <div className="ax-v2 space-y-5">
      {selectedMatch ? (
        <MatchHighlight
          match={selectedMatch}
          events={events.filter((event) => event.match_id === selectedMatch.id)}
          corrections={corrections.filter((correction) => correction.match_id === selectedMatch.id)}
          rosters={rosters}
          canManage={canManage}
        />
      ) : (
        <Card>
          <EmptyState
            icon={CalendarDays}
            title="Sin partidos todavía"
            description="Los partidos aparecen aquí cuando generas el fixture o la llave."
            action={
              canManage ? (
                <Button variant="primary" onClick={onOpenFixtures}>
                  Ir al generador
                </Button>
              ) : undefined
            }
          />
        </Card>
      )}
      {matches.length > 0 && (
        <Card labelledBy="matches-by-date">
          <CardHeader id="matches-by-date" title="Partidos por fecha" subtitle="Elige un partido para ver su marcador y registrar acciones." />
          <div className="mt-3 divide-y divide-[var(--ax-line)]">
            {dates.map((date) => {
              const dateMatches = matches.filter((match) => match.date_number === date)
              if (!dateMatches.length) return null
              const open = openDate === date
              const live = dateMatches.some((match) => match.status === 'live')
              return (
                <div key={date} className="py-1">
                  <button type="button" aria-expanded={open} onClick={() => setOpenDate(open ? null : date)} className="flex w-full cursor-pointer items-center gap-3 py-2.5 text-left">
                    <span className="text-sm font-semibold text-[var(--ax-text)]">Fecha {date}</span>
                    <span className="text-xs text-[var(--ax-muted)]">
                      {dateMatches[0]?.calendar_date
                        ? new Date(`${dateMatches[0].calendar_date}T00:00:00`).toLocaleDateString('es-PA', { weekday: 'short', day: 'numeric', month: 'short' })
                        : 'Sin día asignado'}{' '}
                      · {dateMatches.length} partido{dateMatches.length === 1 ? '' : 's'}
                    </span>
                    {live && <Badge tone="success">En vivo</Badge>}
                    <ChevronDown size={16} aria-hidden="true" className={cx('ml-auto shrink-0 text-[var(--ax-muted)] transition-transform duration-150', open && 'rotate-180')} />
                  </button>
                  {open && (
                    <div className="pb-2">
                      {dateMatches.map((match) => (
                        <MatchRow key={match.id} match={match} selected={match.id === selectedMatch?.id} onPreview={() => setSelectedMatchId(match.id)} />
                      ))}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </Card>
      )}
    </div>
  )
}
