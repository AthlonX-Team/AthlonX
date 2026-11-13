'use client'

import { ChevronDown } from 'lucide-react'
import { useState } from 'react'
import { normalizeDivisionName } from '../_lib/tournament-utils'
import { Division, RosterEntry, TeamSummary, TournamentFixtureCallup, TournamentFixtureCallupPlayer, TournamentFixtureDate, TournamentTeam } from '../_lib/types'
import { TeamFixtureCallupDates } from './team-fixture-callup-dates'
import { TeamsAddForm } from './teams-add-form'
import { TeamsSectionHeader } from './teams-section-header'

export function TeamsSection({
  teams,
  rosters,
  fixtureDates,
  divisions: allDivisions,
  availableTeams,
  maxTeams,
  callups,
  callupPlayers,
  canManage,
  editMode,
  onAddTeam,
  onRemoveTeam,
}: {
  teams: TournamentTeam[]
  rosters: RosterEntry[]
  dates: number[]
  fixtureDates: TournamentFixtureDate[]
  divisions: Division[]
  availableTeams: TeamSummary[]
  maxTeams?: number | null
  callups: TournamentFixtureCallup[]
  callupPlayers: TournamentFixtureCallupPlayer[]
  canManage: boolean
  editMode: boolean
  currentUserId: string
  onAddTeam: (teamId: string, divisionId: string) => void
  onRemoveTeam: (team: TournamentTeam) => void
  onNumberRequest: (request: { teamId: string; playerId: string; playerName: string; currentNumber: number | null }) => void
}) {
  const [expandedTeams, setExpandedTeams] = useState<string[]>([])
  const [showAdd, setShowAdd] = useState(false)
  const [showRemove, setShowRemove] = useState(false)
  const [selectedTeamIds, setSelectedTeamIds] = useState<string[]>([])
  const [selectedDivisionIds, setSelectedDivisionIds] = useState<Record<string, string>>({})
  const [teamQuery, setTeamQuery] = useState('')
  const filteredTeams = availableTeams.filter(
    (team) =>
      !selectedTeamIds.includes(team.id) && `${team.name} ${team.handle || ''} ${team.athlonx_code || ''}`.toLowerCase().includes(teamQuery.toLowerCase())
  )
  const hasTeamCapacity = !maxTeams || teams.length < maxTeams
  function getCompatibleDivisions(team: TeamSummary) {
    return team.divisionNames?.length
      ? allDivisions.filter((division) => team.divisionNames?.some((name) => normalizeDivisionName(name) === normalizeDivisionName(division.name)))
      : allDivisions
  }
  const groupedTeams = teams.map((team) => ({ ...team, divisions: [team.division_name] }))

  function submitAdd() {
    selectedTeamIds.forEach((teamId) => onAddTeam(teamId, selectedDivisionIds[teamId] || ''))
    setSelectedTeamIds([])
    setSelectedDivisionIds({})
    setTeamQuery('')
    setShowAdd(false)
  }

  return (
    <div className="pt-6">
      <TeamsSectionHeader
        count={groupedTeams.length}
        canManage={canManage}
        editMode={editMode}
        showAdd={showAdd}
        setShowAdd={setShowAdd}
        showRemove={showRemove}
        setShowRemove={setShowRemove}
      />
      {canManage && editMode && showAdd && (
        <TeamsAddForm
          teamQuery={teamQuery}
          setTeamQuery={setTeamQuery}
          filteredTeams={filteredTeams}
          selectedTeamIds={selectedTeamIds}
          setSelectedTeamIds={setSelectedTeamIds}
          selectedDivisionIds={selectedDivisionIds}
          setSelectedDivisionIds={setSelectedDivisionIds}
          availableTeams={availableTeams}
          getCompatibleDivisions={getCompatibleDivisions}
          onSubmit={submitAdd}
        />
      )}
      {canManage && editMode && showRemove && (
        <p className="mt-5 rounded-[5px] border border-[#ff7d88]/30 bg-[#ff7d88]/5 p-4 text-sm text-[#ffb0b7]">
          Selecciona “Expulsar del torneo” en el equipo que deseas retirar.
        </p>
      )}
      <div className="mt-6 space-y-3">
        {groupedTeams.length ? (
          groupedTeams.map((team) => {
            const teamKey = `${team.id}-${team.division_id}`
            const expanded = expandedTeams.includes(teamKey)
            const teamRoster = rosters.filter(
              (player) =>
                player.team_id === team.id &&
                (!player.division_id ||
                  player.division_id === team.division_id ||
                  normalizeDivisionName(player.division_name || '') === normalizeDivisionName(team.division_name))
            )
            return (
              <article key={teamKey} className="rounded-[5px] border border-[#29485d] bg-[#07131e]">
                <button
                  type="button"
                  aria-expanded={expanded}
                  aria-controls={`team-dates-${teamKey}`}
                  onClick={() => setExpandedTeams((current) => (current.includes(teamKey) ? current.filter((id) => id !== teamKey) : [...current, teamKey]))}
                  className="flex w-full cursor-pointer items-center gap-3 p-4 text-left sm:p-5"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-[5px] bg-[#b4ff45]/15 font-bold text-[#b4ff45]">
                    {team.logo_url ? <img src={team.logo_url} alt="" className="h-full w-full object-cover" /> : team.name.slice(0, 1).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-bold">{team.name}</p>
                    <p className="mt-1 text-xs text-slate-400">
                      {team.divisions.join(' · ')} · {team.athlonx_code || 'Código pendiente'}
                    </p>
                  </div>
                  <ChevronDown size={18} className={`shrink-0 text-[#b4ff45] transition ${expanded ? 'rotate-180' : ''}`} />
                </button>
                {showRemove && canManage && editMode && (
                  <div className="border-t border-white/10 px-4 pb-4 pt-3 sm:px-5">
                    <button
                      type="button"
                      onClick={() => onRemoveTeam(team)}
                      className="rounded-[5px] border border-[#ff7d88]/50 px-3 py-2 text-xs font-bold text-[#ffb0b7]"
                    >
                      Expulsar del torneo
                    </button>
                  </div>
                )}
                {expanded && (
                  <div id={`team-dates-${teamKey}`} className="border-t border-white/10 p-4 sm:p-5">
                    <TeamFixtureCallupDates
                      team={team}
                      fixtureDates={fixtureDates}
                      callups={callups}
                      callupPlayers={callupPlayers}
                      rosters={teamRoster}
                      canManage={canManage}
                    />
                  </div>
                )}
              </article>
            )
          })
        ) : (
          <p className="text-sm text-slate-500">Todavía no hay equipos inscritos.</p>
        )}
      </div>
    </div>
  )
}
