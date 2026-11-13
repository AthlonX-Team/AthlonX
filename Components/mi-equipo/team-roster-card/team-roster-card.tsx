'use client'

import { AlertTriangle, ArrowRightLeft, ChevronDown, Hash, Layers3, Pencil, Settings2, Trash2, User, UserPlus, Users, X } from 'lucide-react';
import { useMemo, useState } from 'react'
import { supabase } from '../../../lib/supabase'
import { teamPositionOptions } from '../../../lib/team-positions'
import { InvitePanel } from '../invite-panel'
import { MemberRoleEditor, RemoveConfirm } from '../member-role-editor'
import { Button, Card, CardHeader, EmptyState, IconButton, MenuItem, Notice, RowMenu, SearchField, Segment, SkeletonRows, cx } from '../ui';
import { RosterPlayer, TeamDivision, TeamMember } from '../use-team-roster/types';
import { announceTeamChange, sortPlayers } from '../use-team-roster/utils/utils';
import { DivisionManager } from './division-manager';
import { MovePanel } from './move-panel';
import { PlayerDetailsEditor } from './player-details-editor';
import { PlayerRow } from './player-row';

export function TeamRosterCard({ teamId, canManage, discipline, disciplineCode, divisions, players, members, loading, error, reload }: { teamId: string; canManage: boolean; discipline?: string | null; disciplineCode?: string | null; divisions: TeamDivision[]; players: RosterPlayer[]; members: TeamMember[]; loading: boolean; error: string; reload: () => Promise<void> }) {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [expanded, setExpanded] = useState(false)
  const [panel, setPanel] = useState<'invite' | 'divisions' | null>(null)
  const [rowPanel, setRowPanel] = useState<RowPanel>(null)
  const [busyKey, setBusyKey] = useState('')
  const [message, setMessage] = useState('')

  const unassigned = players.filter((player) => !player.divisionId || !divisions.some((division) => division.id === player.divisionId))
  const tabs = useMemo(() => [...divisions, ...(unassigned.length ? [{ id: NO_DIVISION, name: 'Sin división' }] : [])], [divisions, unassigned.length])
  const activeId = tabs.some((tab) => tab.id === selectedId) ? selectedId! : tabs[0]?.id ?? null
  const activeTab = tabs.find((tab) => tab.id === activeId) || null
  const inTab = (player: RosterPlayer) => activeId === NO_DIVISION ? unassigned.includes(player) : player.divisionId === activeId
  const countFor = (id: string) => players.filter((player) => !player.pending && (id === NO_DIVISION ? unassigned.includes(player) : player.divisionId === id)).length
  const activeCount = players.filter((player) => !player.pending).length

  const normalized = query.trim().replace(/^#/, '').toLowerCase()
  const rows = sortPlayers(players.filter(inTab).filter((player) => !normalized || [player.fullName, player.username, player.shirtNumber?.toString()].some((value) => value?.toLowerCase().includes(normalized))))
  const visible = expanded || normalized ? rows : rows.slice(0, VISIBLE_ROWS)

  async function move(player: RosterPlayer, divisionId: string) {
    if (!supabase || !player.playerId) return
    setBusyKey(player.key)
    const { error: rpcError } = await supabase.rpc('set_team_player_division', { p_team_id: teamId, p_player_id: player.playerId, p_division_id: divisionId })
    setBusyKey('')
    if (rpcError) { setMessage(rpcError.message); return }
    setRowPanel(null)
    setMessage(`${player.fullName} ahora está en ${divisions.find((division) => division.id === divisionId)?.name}.`)
    await reload()
    announceTeamChange()
  }

  async function remove(player: RosterPlayer) {
    if (!supabase) return
    setBusyKey(player.key)
    const { error: rpcError } = player.source === 'roster' && player.playerId
      ? await supabase.rpc('remove_team_player_from_division', { p_team_id: teamId, p_player_id: player.playerId })
      : await supabase.rpc('remove_team_member_role_from_division', { p_team_id: teamId, p_user_id: player.userId, p_role: 'atleta', p_division_id: player.divisionId })
    setBusyKey('')
    if (rpcError) { setMessage(rpcError.message); return }
    setRowPanel(null)
    setMessage(`${player.fullName} ya no forma parte de la plantilla.`)
    await reload()
    announceTeamChange()
  }

  // El dorsal y la posición se guardan en players: solo aplica a jugadores con fila en team_players.
  const canEditDetails = (player: RosterPlayer) => canManage && !player.pending && player.source === 'roster' && Boolean(player.playerId)
  const positions = teamPositionOptions(discipline, disciplineCode)

  function menuFor(player: RosterPlayer): MenuItem[] {
    const items: MenuItem[] = []
    if (player.profileId) items.push({ label: 'Ver perfil', icon: User, href: `/perfil/${player.profileId}` })
    if (!canManage || player.pending) return items
    if (canEditDetails(player)) items.push({ label: 'Editar dorsal y posición', icon: Hash, onSelect: () => setRowPanel({ key: player.key, kind: 'details' }) })
    if (player.member) items.push({ label: 'Editar rol y cargo', icon: Pencil, onSelect: () => setRowPanel({ key: player.key, kind: 'edit' }) })
    if (player.source === 'roster' && divisions.length > 1) items.push({ label: 'Mover a otra división', icon: ArrowRightLeft, onSelect: () => setRowPanel({ key: player.key, kind: 'move' }) })
    items.push({ label: 'Quitar del equipo', icon: Trash2, tone: 'danger', separated: true, onSelect: () => setRowPanel({ key: player.key, kind: 'remove' }) })
    return items
  }

  const actions = canManage && <>
    <span className="hidden sm:contents">
      <Button variant="ghost" size="sm" icon={Settings2} onClick={() => setPanel(panel === 'divisions' ? null : 'divisions')} aria-expanded={panel === 'divisions'}>Divisiones</Button>
      <Button variant="secondary" size="sm" icon={UserPlus} onClick={() => setPanel(panel === 'invite' ? null : 'invite')} disabled={!divisions.length} aria-expanded={panel === 'invite'}>Añadir jugador</Button>
    </span>
    <span className="contents sm:hidden">
      <IconButton icon={UserPlus} label="Añadir jugador" onClick={() => setPanel(panel === 'invite' ? null : 'invite')} disabled={!divisions.length} />
      <IconButton icon={Settings2} label="Gestionar divisiones" onClick={() => setPanel(panel === 'divisions' ? null : 'divisions')} />
    </span>
  </>

  return <Card labelledBy="plantilla-titulo" className="space-y-4 sm:space-y-5">
    <CardHeader id="plantilla-titulo" size="lg" title="Plantilla" subtitle={loading ? 'Cargando plantilla…' : `${activeCount} ${activeCount === 1 ? 'jugador' : 'jugadores'} en ${divisions.length} ${divisions.length === 1 ? 'división' : 'divisiones'}`} actions={actions} />

    {panel === 'divisions' && <DivisionManager teamId={teamId} divisions={divisions} countFor={countFor} onClose={() => setPanel(null)} onSaved={async (text) => { setMessage(text); setPanel(null); await reload() }} />}
    {panel === 'invite' && <InvitePanel teamId={teamId} divisions={divisions} members={members} title="Añadir jugador" roles={['atleta']} defaultRole="atleta" defaultDivisionId={activeId !== NO_DIVISION ? activeId : null} onClose={() => setPanel(null)} onSent={() => void reload()} />}

    {loading ? <SkeletonRows count={4} />
      : error && !players.length ? <Notice tone="danger" icon={AlertTriangle}>{error}</Notice>
      : !tabs.length ? <EmptyState icon={Layers3} title="El equipo aún no tiene divisiones" description={canManage ? 'Crea al menos una división para organizar la plantilla e invitar jugadores.' : 'Un directivo debe configurar las divisiones del equipo.'} action={canManage && <Button variant="secondary" size="sm" icon={Settings2} onClick={() => setPanel('divisions')}>Configurar divisiones</Button>} />
      : <>
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div role="group" aria-label="Divisiones" className="ax-scroll-x -mx-4 flex min-w-0 gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
            {tabs.map((tab) => <Segment key={tab.id} active={tab.id === activeId} label={tab.name} count={countFor(tab.id)} onClick={() => { setSelectedId(tab.id); setExpanded(false); setRowPanel(null) }} />)}
          </div>
          <SearchField value={query} onChange={setQuery} label="Buscar en la plantilla" placeholder="Nombre o dorsal" className="lg:w-[220px] lg:shrink-0" />
        </div>

        {rows.length ? <div>
          <div aria-hidden="true" className="hidden h-9 grid-cols-[28px_minmax(0,1fr)_140px_176px_36px] items-center gap-4 rounded-lg bg-[var(--ax-surface-raised)] px-4 text-[11px] font-semibold uppercase tracking-[.08em] text-[var(--ax-muted)] md:grid">
            <span>#</span><span>Jugador</span><span>Posición</span><span>Estado</span><span />
          </div>
          <ul aria-label={`Jugadores de ${activeTab?.name}`}>
            {visible.map((player) => {
              const open = rowPanel?.key === player.key ? rowPanel.kind : null
              return <li key={player.key} className="border-b border-[var(--ax-line)] py-1 md:py-0">
                <PlayerRow player={player} onEditNumber={canEditDetails(player) ? () => setRowPanel({ key: player.key, kind: 'details' }) : undefined} menu={<RowMenu label={`Acciones para ${player.fullName}`} items={menuFor(player)} />} />
                {open === 'details' && <PlayerDetailsEditor teamId={teamId} player={player} positions={positions} onClose={() => setRowPanel(null)} onSaved={async (text) => { setRowPanel(null); setMessage(text); await reload(); announceTeamChange() }} />}
                {open === 'edit' && player.member && <MemberRoleEditor teamId={teamId} roles={members.filter((member) => member.user_id === player.userId)} onClose={() => setRowPanel(null)} />}
                {open === 'move' && <MovePanel player={player} divisions={divisions} busy={busyKey === player.key} onCancel={() => setRowPanel(null)} onMove={(divisionId) => void move(player, divisionId)} />}
                {open === 'remove' && <RemoveConfirm name={player.fullName} detail="Dejará de aparecer en la plantilla y en las próximas convocatorias." busy={busyKey === player.key} onCancel={() => setRowPanel(null)} onConfirm={() => void remove(player)} />}
                {open && <div className="h-2" />}
              </li>
            })}
          </ul>
          <div className="flex items-center justify-between gap-3 pt-4">
            <p className="text-[13px] text-[var(--ax-muted)]">{normalized ? `${rows.length} ${rows.length === 1 ? 'resultado' : 'resultados'}` : <>Mostrando {visible.length} de {rows.length}<span className="hidden sm:inline"> en {activeTab?.name}</span></>}</p>
            {!normalized && rows.length > VISIBLE_ROWS && <button type="button" onClick={() => setExpanded((current) => !current)} className="inline-flex cursor-pointer items-center gap-1 text-[13px] font-semibold text-[var(--ax-accent-text)] hover:underline">
              {expanded ? 'Ver menos' : 'Ver todos'}<ChevronDown size={16} aria-hidden="true" className={cx('transition-transform duration-150', expanded ? 'rotate-180' : '-rotate-90')} />
            </button>}
          </div>
        </div>
          : normalized ? <p className="rounded-[14px] border border-dashed border-[var(--ax-line-strong)] p-5 text-center text-[13px] text-[var(--ax-muted)]">Nadie en {activeTab?.name} coincide con “{query.trim()}”.</p>
          : <EmptyState icon={Users} title={`${activeTab?.name} aún no tiene jugadores`} description="Invita a jugadores registrados en AthlonX; aparecerán aquí cuando acepten la invitación." action={canManage && activeId !== NO_DIVISION && <Button variant="secondary" size="sm" icon={UserPlus} onClick={() => setPanel('invite')}>Invitar jugadores</Button>} />}
      </>}

    {message && <Notice tone="neutral" icon={Users} action={<button type="button" onClick={() => setMessage('')} aria-label="Cerrar aviso" className="cursor-pointer text-[var(--ax-muted)] hover:text-[var(--ax-text)]"><X size={15} /></button>}>{message}</Notice>}
  </Card>
}

export const VISIBLE_ROWS = 8
export const NO_DIVISION = 'sin-division'

export type RowPanel = { key: string; kind: 'details' | 'edit' | 'move' | 'remove' } | null
