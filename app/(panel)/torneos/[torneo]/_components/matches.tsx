'use client'

import { Plus, Minus, Check, Heart, Brain, ArrowRightLeft, Square } from 'lucide-react'
import { StyledSelect } from '../../../../../Components/styled-select'
import { TeamLogo } from './team-logo'
import { FixtureMatch, MatchPlayer } from './types'
import { Empty } from './empty'
import { UpcomingMatches } from './upcoming-matches'
import { MatchesScoreboard } from './matches/matches-scoreboard'
import { MatchesFinishConfirm } from './matches/matches-finish-confirm'
import { MatchesEventsPanel } from './matches/matches-events-panel'
import { MatchesChangesPanel } from './matches/matches-changes-panel'
import { timeLabel } from './utils'
import { createMatchRefresh } from '../_actions/matches/refresh'
import { createMatchFlowActions } from '../_actions/matches/flow-actions'
import { createMatchScoreActions } from '../_actions/matches/score-actions'
import { createMatchRenderHelpers } from '../_actions/matches/render-helpers'
import { createMatchRenderPlayer } from '../_actions/matches/render-player'
import { createMatchRenderTeams } from '../_actions/matches/render-teams'
import { createMatchClockDerived } from '../_actions/matches/clock-derived'
import { useMatchesState } from '../_hooks/use-matches-state'

export function Matches({ matches, players, canManage }: { matches: FixtureMatch[]; players: MatchPlayer[]; canManage: boolean }) {
  const estado = useMatchesState({ matches, players, canManage })
  const {
    selectedMatchId,
    setSelectedMatchId,
    scores,
    setScores,
    events,
    setEvents,
    eventRows,
    setEventRows,
    substitutions,
    setSubstitutions,
    matchPlayers,
    setMatchPlayers,
    seconds,
    setSeconds,
    secondsRef,
    running,
    setRunning,
    isPaused,
    setIsPaused,
    matchStatus,
    setMatchStatus,
    period,
    setPeriod,
    syncError,
    setSyncError,
    confirmation,
    setConfirmation,
    finishConfirmation,
    setFinishConfirmation,
    pendingScore,
    setPendingScore,
    selectedPlayerId,
    setSelectedPlayerId,
    indicatorType,
    setIndicatorType,
    indicatorReason,
    setIndicatorReason,
    changeInId,
    setChangeInId,
    busy,
    setBusy,
    selectedMatch,
    matchId,
    home,
    away,
    homeTeamId,
    awayTeamId,
    rosterPlayers,
    selectedPlayer,
    changedInIds,
    changedOutIds,
  } = estado

  const r0 = createMatchClockDerived({ ...estado })
  const r1 = createMatchRefresh({ ...estado, ...r0 })
  const r2 = createMatchFlowActions({ ...estado, ...r0, ...r1 })
  const r3 = createMatchScoreActions({ ...estado, ...r0, ...r1, ...r2 })
  const r4 = createMatchRenderHelpers({ ...estado, ...r0, ...r1, ...r2, ...r3 })
  const r5 = createMatchRenderPlayer({ ...estado, ...r0, ...r1, ...r2, ...r3, ...r4 })
  const r6 = createMatchRenderTeams({ ...estado, ...r0, ...r1, ...r2, ...r3, ...r4, ...r5 })
  const todo = { ...estado, ...r0, ...r1, ...r2, ...r3, ...r4, ...r5, ...r6 }
  const { renderTeamPlayers } = r6

  if (!matches.length) {
    return (
      <section className="mt-6 rounded-2xl bg-[#081522] p-4 text-white shadow-sm sm:p-6">
        <Empty text="No hay partidos registrados en Supabase" />
      </section>
    )
  }
  const { actionButton, changePeriod, clock, finishMatch, isFinished, pauseMatch, registerScore, startMatch, statusClass, statusLabel } = todo

  return (
    <>
      <section className="mt-6 rounded-2xl bg-[#081522] p-4 text-white shadow-sm sm:p-6">
        {syncError && (
          <p role="alert" className="mb-4 rounded-lg border border-red-300/40 bg-red-950/40 px-3 py-2 text-xs text-red-200">
            No se pudo sincronizar el partido: {syncError}
          </p>
        )}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div>
            <p className="font-heading text-xs uppercase tracking-[.25em] text-slate-400">Torneo sevens</p>
            <h2 className="font-display text-3xl uppercase">Partidos</h2>
          </div>
          <span className={`rounded-full border px-3 py-1 text-xs font-bold ${statusClass}`}>{statusLabel}</span>
        </div>

        <div className="mt-5 rounded-xl border border-white/10 bg-[#10283a] p-3">
          <StyledSelect
            label="Seleccionar partido"
            value={selectedMatchId}
            onChange={setSelectedMatchId}
            options={matches.map((item, index) => ({ value: item.id || String(index), label: `Fecha ${item.date}: ${item.local} vs. ${item.visitor} · ${timeLabel(item.time)}` }))}
          />
        </div>

        <MatchesScoreboard vm={todo} />

        {confirmation === 'start' && (
          <div className="mt-4 rounded-xl border border-[#B4FF45] bg-[#e9fbd0] p-4 text-[#365e00]">
            <p className="font-bold">¿Confirmas {isPaused ? 'reanudar' : 'iniciar'} el partido?</p>
            <div className="mt-3 flex gap-2">
              <button type="button" disabled={busy} onClick={startMatch} className="rounded-lg bg-[#081522] px-3 py-2 text-sm font-bold text-white disabled:opacity-40">
                Confirmar inicio
              </button>
              <button type="button" onClick={() => setConfirmation(null)} className="rounded-lg border border-[#365e00] px-3 py-2 text-sm font-bold">
                Cancelar
              </button>
            </div>
          </div>
        )}

        <MatchesFinishConfirm vm={todo} />

        <MatchesEventsPanel vm={todo} />

        <MatchesChangesPanel vm={todo} />

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {renderTeamPlayers(homeTeamId, home)}
          {renderTeamPlayers(awayTeamId, away)}
        </div>

        {pendingScore && (
          <div className="mt-4 rounded-xl border border-[#B4FF45] bg-[#e9fbd0] p-3 text-sm text-[#365e00]">
            <p>
              Confirmar {pendingScore.action} para {pendingScore.side === 'home' ? home : away}.
            </p>
            <div className="mt-2 flex gap-2">
              <button type="button" disabled={busy} onClick={registerScore} className="rounded-lg bg-[#081522] px-3 py-2 font-bold text-white disabled:opacity-40">
                <Check size={14} className="mr-1 inline" /> Aplicar
              </button>
              <button type="button" onClick={() => setPendingScore(null)} className="rounded-lg border border-[#365e00] px-3 py-2 font-bold">
                Cancelar
              </button>
            </div>
          </div>
        )}
      </section>
      <UpcomingMatches matches={matches} />
    </>
  )
}
