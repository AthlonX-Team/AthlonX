'use client'

import { CalendarDays, Coffee } from 'lucide-react'
import { Badge, Button, Card, CardHeader, EmptyState } from '../../../mi-equipo/ui'
import { dateLabel } from '../utils'
import type { LeagueVm } from './use-league-generator'

// Vista previa de las fechas: partidos por hora, recesos y canchas libres.
export function LeaguePreviewCard({ vm, onOpenCalendar }: { vm: LeagueVm; onOpenCalendar?: () => void }) {
  const { preview, teams, divisions, settings, mode, pool, matches } = vm
  return (
    <Card labelledBy="league-preview">
      <CardHeader
        id="league-preview"
        title="Vista previa"
        subtitle={preview.dates.length ? `${preview.dates.length} fecha${preview.dates.length === 1 ? '' : 's'} · ${vm.totalPreviewMatches} partidos` : 'Nada por programar'}
        actions={
          onOpenCalendar && matches.length > 0 ? (
            <Button size="sm" icon={CalendarDays} onClick={onOpenCalendar}>
              Ver fixtures
            </Button>
          ) : undefined
        }
      />
      <div className="mt-4 space-y-3">
        {preview.dates.length ? (
          preview.dates.map((date, index) => {
            const divisionIds = new Set(date.matches.map((match) => match.divisionId))
            const perTeamCount = new Map<string, number>(teams.filter((team) => divisionIds.has(team.division_id)).map((team) => [team.id, 0]))
            for (const match of date.matches) for (const id of [match.localTeamId, match.visitorTeamId]) perTeamCount.set(id, (perTeamCount.get(id) || 0) + 1)
            const counts = [...perTeamCount.values()]
            return (
              <div key={index} className="rounded-[14px] bg-[var(--ax-surface-sunken)] px-4 py-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-[var(--ax-text)]">
                    {mode === 'automatic' ? `Fecha ${index + 1}` : 'Nueva fecha'} <span className="font-normal text-[var(--ax-muted)]">· {dateLabel(date.calendarDate)}</span>
                  </p>
                  <span className="text-xs text-[var(--ax-muted)]">
                    {date.matches.length} partidos · {Math.min(...counts)}–{Math.max(...counts)} por equipo
                  </span>
                </div>
                <ul className="mt-1.5 divide-y divide-[var(--ax-line)]">
                  {date.matches.map((match, position) => {
                    const recess = date.recesses.find((item) => item.time > (date.matches[position - 1]?.time || '') && item.time <= match.time && position > 0)
                    return (
                      <li key={`${match.localTeamId}-${match.visitorTeamId}-${position}`}>
                        {recess && (
                          <p className="flex items-center gap-2 py-2 text-xs font-semibold text-[var(--ax-warning-text)]">
                            <Coffee size={13} aria-hidden="true" />
                            Receso · {recess.time} · {recess.minutes} min
                          </p>
                        )}
                        <div className="flex items-center gap-3 py-2 text-sm">
                          <span className="w-11 shrink-0 text-xs tabular-nums text-[var(--ax-muted)]">{match.time}</span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate font-medium text-[var(--ax-text)]">
                              {vm.teamName(match.localTeamId)} <span className="px-1 text-[var(--ax-muted)]">vs</span> {vm.teamName(match.visitorTeamId)}
                            </span>
                            {divisions.length > 1 && <span className="block truncate text-xs text-[var(--ax-muted)] sm:hidden">{vm.divisionName(match.divisionId)}</span>}
                          </span>
                          {divisions.length > 1 && <span className="hidden max-w-[40%] shrink-0 truncate text-xs text-[var(--ax-muted)] sm:block">{vm.divisionName(match.divisionId)}</span>}
                          {settings.courts > 1 && <Badge>Cancha {match.court}</Badge>}
                        </div>
                        {(() => {
                          // Tanda con canchas sin usar: los equipos que podían jugar están descansando.
                          if (settings.courts < 2 || date.matches[position + 1]?.time === match.time) return null
                          const used = date.matches.filter((item) => item.time === match.time).length
                          if (used >= settings.courts) return null
                          const free = Array.from({ length: settings.courts - used }, (_, index) => used + index + 1)
                          return (
                            <p className="flex items-center gap-3 py-1.5 text-xs text-[var(--ax-muted)]">
                              <span className="w-11 shrink-0 tabular-nums">{match.time}</span>
                              <span className="min-w-0 flex-1">
                                {free.length === 1 ? `Cancha ${free[0]} libre` : `Canchas ${free.join(' y ')} libres`}
                                {position === date.matches.length - 1 ? ' · no quedan más partidos en la fecha' : ' · los equipos disponibles están descansando'}
                              </span>
                            </p>
                          )
                        })()}
                      </li>
                    )
                  })}
                </ul>
              </div>
            )
          })
        ) : (
          <EmptyState
            icon={CalendarDays}
            title={pool.length || mode === 'manual' ? 'Sin partidos en la vista previa' : 'La liga ya está programada'}
            description={mode === 'manual' ? 'Agrega enfrentamientos para ver sus horarios.' : pool.length ? 'Ajusta los partidos por fecha.' : 'Todos los enfrentamientos de la liga ya tienen fecha.'}
          />
        )}
      </div>
    </Card>
  )
}
