'use client'

import { Check, CircleAlert, X } from 'lucide-react'
import { Button, Card, CardHeader, cx, Notice } from '../../../../../../Components/mi-equipo/ui'
import { ShootoutKick } from '../_lib/types'

export type ShootoutTeamColumnProps = {
  teamId: string
  teamName: string
  kicks: ShootoutKick[]
  rounds: number[]
  canManage: boolean
  saving: boolean
  onRecord: (teamId: string, result: 'goal' | 'miss') => Promise<void>
}

// Muestra los tiros de un equipo y permite registrar el siguiente lanzamiento.
export function ShootoutTeamColumn({ teamId, teamName, kicks, rounds, canManage, saving, onRecord }: ShootoutTeamColumnProps) {
  const goals = kicks.filter((kick) => kick.result === 'goal').length
  const nextRound = kicks.length + 1
  return (
    <div className="min-w-0 rounded-[14px] border border-[var(--ax-line)] bg-[var(--ax-surface-sunken)] p-3.5">
      <div className="flex items-center justify-between gap-3">
        <p className="truncate text-sm font-semibold text-[var(--ax-text)]">{teamName}</p>
        <p className="shrink-0 text-[13px] font-semibold tabular-nums text-[var(--ax-accent-text)]">
          {goals} / {kicks.length}
        </p>
      </div>
      <ol className="mt-3 flex flex-wrap gap-1.5" aria-label={`Tiros de ${teamName}`}>
        {rounds.map((round) => {
          const kick = kicks.find((item) => item.round_number === round)
          return (
            <li
              key={round}
              title={round <= 5 ? `Tiro ${round}` : `Muerte súbita ${round - 5}`}
              className={cx(
                'flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold',
                kick?.result === 'goal'
                  ? 'bg-[var(--ax-accent)] text-[var(--ax-on-accent)]'
                  : kick
                    ? 'bg-[var(--ax-danger-soft)] text-[var(--ax-danger-text)]'
                    : round === nextRound
                      ? 'border-2 border-dashed border-[var(--ax-accent-line)] text-[var(--ax-muted)]'
                      : 'border border-[var(--ax-line-strong)] text-[var(--ax-muted)]'
              )}
            >
              {kick ? kick.result === 'goal' ? <Check size={14} aria-label="Gol" /> : <X size={14} aria-label="Fallo" /> : round}
            </li>
          )
        })}
      </ol>
      {canManage && (
        <div className="mt-3 grid grid-cols-2 gap-2">
          <Button size="sm" variant="primary" disabled={saving} onClick={() => void onRecord(teamId, 'goal')}>
            Gol
          </Button>
          <Button size="sm" variant="danger" disabled={saving} onClick={() => void onRecord(teamId, 'miss')}>
            Fallo
          </Button>
        </div>
      )}
    </div>
  )
}

export type ShootoutPanelProps = {
  localTeamId: string
  localTeamName: string
  visitorTeamId: string
  visitorTeamName: string
  kicks: ShootoutKick[]
  canManage: boolean
  saving: boolean
  onRecord: (teamId: string, result: 'goal' | 'miss') => Promise<void>
}

// Organiza los cinco tiros reglamentarios y las rondas de muerte súbita.
export function ShootoutPanel({ localTeamId, localTeamName, visitorTeamId, visitorTeamName, kicks, canManage, saving, onRecord }: ShootoutPanelProps) {
  const localKicks = kicks.filter((kick) => kick.team_id === localTeamId)
  const visitorKicks = kicks.filter((kick) => kick.team_id === visitorTeamId)
  const localGoals = localKicks.filter((kick) => kick.result === 'goal').length
  const visitorGoals = visitorKicks.filter((kick) => kick.result === 'goal').length
  const highestRound = kicks.reduce((highest, kick) => Math.max(highest, kick.round_number), 0)
  const tiedAfterFive = localKicks.length >= 5 && visitorKicks.length >= 5 && localGoals === visitorGoals
  const visibleRounds = Math.max(5, highestRound, tiedAfterFive ? highestRound + 1 : 5)
  const rounds = Array.from({ length: visibleRounds }, (_, index) => index + 1)
  return (
    <Card labelledBy="shootout-title">
      <CardHeader
        id="shootout-title"
        title="Tanda de penales"
        subtitle="Cinco tiros por equipo. Si siguen empatados, sigue la muerte súbita."
        actions={
          <span className="font-display text-[28px] leading-none tabular-nums text-[var(--ax-text)]">
            {localGoals} – {visitorGoals}
          </span>
        }
      />
      {tiedAfterFive && (
        <div className="mt-4">
          <Notice tone="warning" icon={CircleAlert}>
            Muerte súbita: un tiro por equipo en cada ronda.
          </Notice>
        </div>
      )}
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <ShootoutTeamColumn teamId={localTeamId} teamName={localTeamName} kicks={localKicks} rounds={rounds} canManage={canManage} saving={saving} onRecord={onRecord} />
        <ShootoutTeamColumn teamId={visitorTeamId} teamName={visitorTeamName} kicks={visitorKicks} rounds={rounds} canManage={canManage} saving={saving} onRecord={onRecord} />
      </div>
    </Card>
  )
}
