'use client'

import { UserPlus } from 'lucide-react'
import { StyledSelect } from '../../../../../Components/styled-select'
import { Empty } from './empty'
import { FixtureDate, MatchPlayer, Team } from './types'
import { initials } from './utils'
import { createPlayersRoster } from '../_actions/players/roster'
import { createPlayersAddAction } from '../_actions/players/add-player'
import { createPlayersRosterActions } from '../_actions/players/roster-actions'
import { usePlayersSync } from '../_hooks/use-players-sync'
import { PlayersHeaderBar } from './players/players-header-bar'
import { PlayersRosterHeader } from './players/players-roster-header'
import { PlayersRosterBody } from './players/players-roster-body'
import { PlayersAddForm } from './players/players-add-form'
import { usePlayersState } from '../_hooks/use-players-state'

export function Players({ teams, fixtureDates, initialPlayers, canManage }: { teams: Team[]; fixtureDates: FixtureDate[]; initialPlayers: MatchPlayer[]; canManage: boolean }) {
  const estado = usePlayersState({ teams, fixtureDates, initialPlayers, canManage })
  const {
    selectedFixtureId,
    setSelectedFixtureId,
    selectedTeamId,
    setSelectedTeamId,
    roster,
    setRoster,
    editingPlayerIds,
    setEditingPlayerIds,
    availablePlayers,
    setAvailablePlayers,
    existingPlayerId,
    setExistingPlayerId,
    playerName,
    setPlayerName,
    shirtNumber,
    setShirtNumber,
    isSubstitute,
    setIsSubstitute,
    loading,
    setLoading,
    busy,
    setBusy,
    message,
    setMessage,
    error,
    setError,
    selectedDate,
    selectedTeam,
    teamPlayers,
  } = estado

  const r0 = createPlayersRoster({ ...estado })
  const r1 = createPlayersAddAction({ ...estado, ...r0 })
  const r2 = createPlayersRosterActions({ ...estado, ...r0, ...r1 })
  const todo = { ...estado, ...r0, ...r1, ...r2 }
  usePlayersSync(todo)
  const { addPlayer, removePlayer, savePlayer } = todo

  if (!fixtureDates.length) {
    return (
      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="font-heading text-3xl font-black uppercase">Jugadores</h2>
        <Empty text="Primero genera al menos un fixture para registrar jugadores por fecha." />
      </section>
    )
  }

  return (
    <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <PlayersHeaderBar vm={todo} />

      <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4">
        <PlayersRosterHeader vm={todo} />

        <PlayersRosterBody vm={todo} />
      </div>

      <PlayersAddForm vm={todo} />

      {error && (
        <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm font-semibold text-red-700">
          {error}
        </p>
      )}
      {message && (
        <p role="status" className="mt-4 rounded-lg bg-[#e9fbd0] p-3 text-sm font-semibold text-[#365e00]">
          {message}
        </p>
      )}
    </section>
  )
}
