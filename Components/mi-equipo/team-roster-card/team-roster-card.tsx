'use client'

import { AlertTriangle, Layers3, Settings2, UserPlus, Users } from 'lucide-react'
import { useMemo, useState } from 'react'
import { teamPositionOptions } from '../../../lib/team-positions'
import { Button, Card, CardHeader, EmptyState, Notice, SkeletonRows } from '../ui'
import { RosterPlayer, TeamDivision, TeamMember } from '../use-team-roster/types'
import { announceTeamChange, sortPlayers } from '../use-team-roster/utils/utils'
import { createTeamRosterActions } from './team-roster-actions'
import { TeamRosterHeaderActions } from './team-roster-header-actions'
import { buildRosterMenu } from './team-roster-menu'
import { TeamRosterRows } from './team-roster-rows'
import { TeamRosterEmpty, TeamRosterMessage, TeamRosterPanels } from './team-roster-panels'
import { TeamRosterTabs } from './team-roster-tabs'

export function TeamRosterCard({
  teamId,
  canManage,
  discipline,
  disciplineCode,
  divisions,
  players,
  members,
  loading,
  error,
  reload,
}: {
  teamId: string
  canManage: boolean
  discipline?: string | null
  disciplineCode?: string | null
  divisions: TeamDivision[]
  players: RosterPlayer[]
  members: TeamMember[]
  loading: boolean
  error: string
  reload: () => Promise<void>
}) {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [expanded, setExpanded] = useState(false)
  const [panel, setPanel] = useState<'invite' | 'divisions' | null>(null)
  const [rowPanel, setRowPanel] = useState<RowPanel>(null)
  const [busyKey, setBusyKey] = useState('')
  const [message, setMessage] = useState('')

  const unassigned = players.filter((player) => !player.divisionId || !divisions.some((division) => division.id === player.divisionId))
  const tabs = useMemo(() => [...divisions, ...(unassigned.length ? [{ id: NO_DIVISION, name: 'Sin división' }] : [])], [divisions, unassigned.length])
  const activeId = tabs.some((tab) => tab.id === selectedId) ? selectedId! : (tabs[0]?.id ?? null)
  const activeTab = tabs.find((tab) => tab.id === activeId) || null
  const inTab = (player: RosterPlayer) => (activeId === NO_DIVISION ? unassigned.includes(player) : player.divisionId === activeId)
  const countFor = (id: string) =>
    players.filter((player) => !player.pending && (id === NO_DIVISION ? unassigned.includes(player) : player.divisionId === id)).length
  const activeCount = players.filter((player) => !player.pending).length

  const normalized = query.trim().replace(/^#/, '').toLowerCase()
  const rows = sortPlayers(
    players
      .filter(inTab)
      .filter((player) => !normalized || [player.fullName, player.username, player.shirtNumber?.toString()].some((value) => value?.toLowerCase().includes(normalized)))
  )
  const visible = expanded || normalized ? rows : rows.slice(0, VISIBLE_ROWS)

  const { move, remove } = createTeamRosterActions({ teamId, divisions, reload, setBusyKey, setRowPanel, setMessage })

  // El dorsal y la posición se guardan en players: solo aplica a jugadores con fila en team_players.
  const canEditDetails = (player: RosterPlayer) => canManage && !player.pending && player.source === 'roster' && Boolean(player.playerId)
  const positions = teamPositionOptions(discipline, disciplineCode)

  return (
    <Card labelledBy="plantilla-titulo" className="space-y-4 sm:space-y-5">
      <CardHeader
        id="plantilla-titulo"
        size="lg"
        title="Plantilla"
        subtitle={loading ? 'Cargando plantilla…' : `${activeCount} ${activeCount === 1 ? 'jugador' : 'jugadores'} en ${divisions.length} ${divisions.length === 1 ? 'división' : 'divisiones'}`}
        actions={<TeamRosterHeaderActions canManage={canManage} panel={panel} setPanel={setPanel} divisions={divisions} />}
      />

      <TeamRosterPanels
        teamId={teamId}
        divisions={divisions}
        members={members}
        panel={panel}
        setPanel={setPanel}
        activeDivisionId={activeId !== NO_DIVISION ? activeId : null}
        countFor={countFor}
        setMessage={setMessage}
        reload={reload}
      />

      {loading ? (
        <SkeletonRows count={4} />
      ) : error && !players.length ? (
        <Notice tone="danger" icon={AlertTriangle}>
          {error}
        </Notice>
      ) : !tabs.length ? (
        <EmptyState
          icon={Layers3}
          title="El equipo aún no tiene divisiones"
          description={canManage ? 'Crea al menos una división para organizar la plantilla e invitar jugadores.' : 'Un directivo debe configurar las divisiones del equipo.'}
          action={
            canManage && (
              <Button variant="secondary" size="sm" icon={Settings2} onClick={() => setPanel('divisions')}>
                Configurar divisiones
              </Button>
            )
          }
        />
      ) : (
        <>
          <TeamRosterTabs
            tabs={tabs}
            activeId={activeId}
            countFor={countFor}
            onSelect={(id) => {
              setSelectedId(id)
              setExpanded(false)
              setRowPanel(null)
            }}
            query={query}
            setQuery={setQuery}
          />

          {rows.length ? (
            <TeamRosterRows
              teamId={teamId}
              rows={rows}
              visible={visible}
              normalized={normalized}
              expanded={expanded}
              setExpanded={setExpanded}
              activeTabName={activeTab?.name}
              rowPanel={rowPanel}
              setRowPanel={setRowPanel}
              busyKey={busyKey}
              canEditDetails={canEditDetails}
              menuFor={(player) => buildRosterMenu(player, { canManage, canEditDetails, divisions, setRowPanel })}
              positions={positions}
              divisions={divisions}
              members={members}
              onMove={(player, divisionId) => void move(player, divisionId)}
              onRemove={(player) => void remove(player)}
              onDetailsSaved={async (text) => {
                setRowPanel(null)
                setMessage(text)
                await reload()
                announceTeamChange()
              }}
              visibleRows={VISIBLE_ROWS}
            />
          ) : (
            <TeamRosterEmpty
              normalized={normalized}
              query={query.trim()}
              tabName={activeTab?.name}
              canInvite={canManage && activeId !== NO_DIVISION}
              onInvite={() => setPanel('invite')}
            />
          )}
        </>
      )}

      {message && <TeamRosterMessage message={message} onClose={() => setMessage('')} />}
    </Card>
  )
}

export const VISIBLE_ROWS = 8
export const NO_DIVISION = 'sin-division'

export type RowPanel = { key: string; kind: 'details' | 'edit' | 'move' | 'remove' } | null
