'use client'

import { Edit3, Layers3, Plus, Save, Trash2, UserPlus } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { supabase } from '../../../lib/supabase'
import { DivisionInviteForm } from '../division-invite-form';
import { DivisionPlayers } from '../division-players';
import { DivisionStaff } from '../division-staff';
import { DivisionMember, TeamDivision, TeamPlayer } from '../types';
import { DIVISION_OPTIONS } from '../utils';

export function TeamDivisionSettings({ teamId, canManageDivisions = true, canManageRoster = canManageDivisions }: { teamId?: string; canManageDivisions?: boolean; canManageRoster?: boolean }) {
  const [divisions, setDivisions] = useState<TeamDivision[]>([])
  const [players, setPlayers] = useState<TeamPlayer[]>([])
  const [members, setMembers] = useState<DivisionMember[]>([])
  const [selectedDivisionId, setSelectedDivisionId] = useState<string | null>(null)
  const [editing, setEditing] = useState(false)
  const [showDivisionOptions, setShowDivisionOptions] = useState(false)
  const [showPlayerForm, setShowPlayerForm] = useState(false)
  const [showStaffForm, setShowStaffForm] = useState(false)
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [actionKey, setActionKey] = useState('')
  const [dirty, setDirty] = useState(false)
  const [message, setMessage] = useState('')
  const rosterActionsEnabled = canManageRoster && (!canManageDivisions || editing)

  async function loadData(preferredDivisionName?: string) {
    if (!supabase || !teamId) return false

    setLoading(true)
    const [{ data, error }, playerResult, { data: memberData, error: memberError }] = await Promise.all([
      // The AthlonX code is optional until the division-code migration is applied.
      // Loading the division identity must not block saving the division itself.
      supabase.from('team_division_catalog').select('id, name').eq('team_id', teamId).order('name'),
      supabase.from('team_players').select('player_id, division_id, players(id, user_id, full_name, shirt_number, position, photo_url)').eq('team_id', teamId),
      supabase.rpc('get_team_members_for_manager', { p_team_id: teamId }),
    ])

    let playerData = playerResult.data
    let playerError = playerResult.error
    if (playerError?.message.toLowerCase().includes('team_players.division_id')) {
      const fallback = await supabase.from('team_players').select('player_id, players(id, user_id, full_name, shirt_number, position, photo_url)').eq('team_id', teamId)
      playerData = fallback.data ? fallback.data.map((row) => ({ ...row, division_id: null })) : null
      playerError = fallback.error
    }
    setLoading(false)

    if (error || playerError) {
      setMessage(error?.message || playerError?.message || memberError?.message || 'No se pudo cargar la plantilla.')
      return false
    }

    const availableNames = new Set(DIVISION_OPTIONS.map((division) => division.value.toLowerCase()))
    const nextDivisions = ((data ?? []) as TeamDivision[]).filter((division) => availableNames.has(division.name.trim().toLowerCase()))
    const nextPlayers = ((playerData ?? []) as Array<{ player_id: string; division_id: string | null; players: TeamPlayer['player'] | TeamPlayer['player'][] | null }>)
      .map((row) => ({ player_id: row.player_id, division_id: row.division_id, player: Array.isArray(row.players) ? row.players[0] : row.players }))
      .filter((row): row is TeamPlayer => Boolean(row.player))
    const nextMembers = ((memberData ?? []) as DivisionMember[]).filter((member) => member.role !== 'owner' && member.role !== 'directivo')

    setDivisions(nextDivisions)
    setPlayers(nextPlayers)
    setMembers(memberError ? [] : nextMembers)
    setSelectedDivisionId((current) => {
      if (current && nextDivisions.some((division) => division.id === current)) return current
      const preferred = preferredDivisionName?.trim().toLowerCase()
      return nextDivisions.find((division) => division.name.trim().toLowerCase() === preferred)?.id || nextDivisions[0]?.id || null
    })
    setDirty(false)
    if (memberError) setMessage(memberError.message)
    return true
  }

  useEffect(() => {
    void loadData()
    const refreshMembers = () => void loadData()
    window.addEventListener('athlonx-team-members-change', refreshMembers)
    return () => window.removeEventListener('athlonx-team-members-change', refreshMembers)
  }, [teamId])

  const availableOptions = useMemo(
    () => DIVISION_OPTIONS.filter((option) => !divisions.some((division) => division.name === option.value)),
    [divisions],
  )
  const selectedDivision = divisions.find((division) => division.id === selectedDivisionId) || null

  function addDivision(name: string) {
    if (divisions.some((division) => division.name === name)) return
    const nextDivision = { id: `new-${name}`, name }
    setDivisions((current) => [...current, nextDivision])
    setSelectedDivisionId(nextDivision.id)
    setShowDivisionOptions(false)
    setShowPlayerForm(false)
    setShowStaffForm(false)
    setDirty(true)
    setMessage('La división se añadió al borrador. Guarda para crearla.')
  }

  function removeDivision(divisionId: string) {
    const division = divisions.find((item) => item.id === divisionId)
    if (!division || !window.confirm(`¿Seguro que deseas eliminar la división "${division.name}"?`)) return

    const remaining = divisions.filter((division) => division.id !== divisionId)
    setDivisions(remaining)
    setSelectedDivisionId((current) => current === divisionId ? remaining[0]?.id || null : current)
    setDirty(true)
    setShowPlayerForm(false)
    setShowStaffForm(false)
    setMessage('La división se quitó del borrador. Guarda para confirmar.')
  }

  async function saveDivisions() {
    if (!supabase || !teamId) return
    if (!dirty) {
      setEditing(false)
      setShowPlayerForm(false)
      setShowStaffForm(false)
      setShowDivisionOptions(false)
      setMessage('No hay cambios de divisiones para guardar.')
      return
    }
    const selectedDivisionName = selectedDivision?.name
    setSaving(true)
    setMessage('')
    const { error } = await supabase.rpc('save_team_divisions', { p_team_id: teamId, p_divisions: divisions.map((division) => division.name) })
    setSaving(false)
    if (error) return setMessage(error.message)
    const loaded = await loadData(selectedDivisionName)
    if (!loaded) return
    setEditing(false)
    setShowPlayerForm(false)
    setShowStaffForm(false)
    setShowDivisionOptions(false)
    setMessage('Los cambios de la división se guardaron correctamente.')
  }

  function toggleInviteForm(kind: 'player' | 'staff') {
    if (selectedDivision?.id.startsWith('new-')) {
      setMessage('Guarda la división primero. Después podrás buscar y enviar invitaciones.')
      return
    }
    setMessage('')
    if (kind === 'player') setShowPlayerForm((current) => !current)
    else setShowStaffForm((current) => !current)
  }

  async function removeLegacyPlayer(playerId: string) {
    if (!supabase || !teamId) return
    if (!window.confirm('¿Seguro que deseas quitar este jugador de la plantilla?')) return
    setActionKey(`player-${playerId}`)
    const { error } = await supabase.rpc('remove_team_player_from_division', { p_team_id: teamId, p_player_id: playerId })
    setActionKey('')
    if (error) return setMessage(error.message)
    await loadData()
    window.dispatchEvent(new CustomEvent('athlonx-team-members-change'))
  }

  async function removeMember(member: DivisionMember) {
    if (!supabase || !teamId) return
    if (!window.confirm(`¿Seguro que deseas quitar a "${member.full_name}" de este rol?`)) return
    setActionKey(`member-${member.user_id}-${member.role}-${member.division_id || 'global'}`)
    const { error } = await supabase.rpc('remove_team_member_role_from_division', { p_team_id: teamId, p_user_id: member.user_id, p_role: member.role, p_division_id: member.division_id })
    setActionKey('')
    if (error) return setMessage(error.message)
    await loadData()
    window.dispatchEvent(new CustomEvent('athlonx-team-members-change'))
  }

  function editStaff(member: DivisionMember) {
    window.dispatchEvent(new CustomEvent('athlonx-team-members-edit', { detail: { teamId, userId: member.user_id } }))
    setMessage(`Puedes editar el rol de ${member.full_name} en la sección Miembros del equipo.`)
  }

  function divisionPlayers(divisionId: string) {
    const legacyPlayers = players.filter((row) => row.division_id === divisionId)
    const legacyUserIds = new Set(legacyPlayers.map((row) => row.player.user_id).filter((userId): userId is string => Boolean(userId)))
    return {
      legacyPlayers,
      invitedPlayers: members.filter((member) => member.role === 'atleta' && member.division_id === divisionId && !legacyUserIds.has(member.user_id)),
      staff: members.filter((member) => (member.role === 'entrenador' || member.role === 'staff') && (member.division_id === divisionId || member.division_id === null)),
    }
  }

  return (
    <section className="mt-8 rounded-3xl border border-[#1f4057] bg-[#0b1d2c] p-6 sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[.2em] text-[#b4ff45]">Perfil deportivo</p>
          <h2 className="mt-2 font-display text-3xl uppercase">Jugadores y cuerpo técnico</h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-400">Consulta la plantilla por división y administra los jugadores y las personas que forman parte del cuerpo técnico.</p>
        </div>
        <Layers3 className="text-[#b4ff45]" size={26} />
      </div>

      {!teamId ? <p className="mt-7 rounded-2xl border border-dashed border-[#31556b] p-5 text-sm text-slate-400">Este equipo todavía no tiene una cuenta vinculada.</p> : loading ? <p className="mt-7 rounded-2xl border border-dashed border-[#31556b] p-5 text-sm text-slate-400">Cargando plantilla...</p> : <>
        <div className="mt-5 flex flex-wrap items-center gap-2">
          {divisions.map((division) => <div key={division.id} className={`flex items-center overflow-hidden rounded-full border ${selectedDivisionId === division.id ? 'border-[#b4ff45] bg-[#b4ff45] text-[#07131e]' : 'border-[#31556b] bg-[#e8e8e8] text-[#07131e]'}`}><button type="button" onClick={() => setSelectedDivisionId(division.id)} className="cursor-pointer px-4 py-1.5 text-xs font-bold">{division.name}</button>{editing && canManageDivisions && <button type="button" onClick={() => removeDivision(division.id)} aria-label={`Eliminar ${division.name}`} className="cursor-pointer border-l border-[#07131e]/20 px-2 py-1.5 hover:bg-red-300"><Trash2 size={13} /></button>}</div>)}
          {editing && canManageDivisions && availableOptions.length > 0 && <div className="relative"><button type="button" onClick={() => setShowDivisionOptions((current) => !current)} className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#31556b] px-4 py-1.5 text-xs font-bold text-slate-200 hover:border-[#b4ff45] hover:text-[#b4ff45]"><Plus size={13} />Añadir</button>{showDivisionOptions && <div className="absolute left-0 top-9 z-20 w-56 overflow-hidden rounded-xl border border-[#31556b] bg-[#0d2232] p-2 shadow-2xl">{availableOptions.map((option) => <button key={option.value} type="button" onClick={() => addDivision(option.value)} className="block w-full cursor-pointer rounded-lg px-3 py-2 text-left text-sm font-semibold text-slate-200 hover:bg-[#b4ff45]/15 hover:text-[#b4ff45]">{option.value}</button>)}</div>}</div>}
          {canManageDivisions && (editing ? <button type="button" onClick={() => void saveDivisions()} disabled={saving} className="ml-auto inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#b4ff45] px-4 py-1.5 text-xs font-bold text-[#07131e] disabled:cursor-wait disabled:opacity-60"><Save size={13} />{saving ? 'Guardando...' : 'Guardar'}</button> : <button type="button" onClick={() => setEditing(true)} className="ml-auto inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#b4ff45] px-4 py-1.5 text-xs font-bold text-[#07131e]"><Edit3 size={13} />Editar</button>)}
        </div>

        {selectedDivision ? (() => {
          const { legacyPlayers, invitedPlayers, staff } = divisionPlayers(selectedDivision.id)
          return <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(260px,.8fr)]"><section className="min-w-0 rounded-2xl border border-[#1f4057] bg-[#07131e] p-4 sm:p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="font-display text-2xl uppercase leading-none">Plantilla de jugadores</p><h3 className="mt-1 font-display text-2xl uppercase text-slate-200">{selectedDivision.name}</h3></div>{rosterActionsEnabled && <button type="button" onClick={() => toggleInviteForm('player')} className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#b4ff45] px-3 py-1.5 text-xs font-bold text-[#07131e]"><UserPlus size={14} />Añadir</button>}</div>{rosterActionsEnabled && showPlayerForm && !selectedDivision.id.startsWith('new-') && <DivisionInviteForm teamId={teamId} divisionId={selectedDivision.id} members={members} role="atleta" onSent={() => void loadData(selectedDivision.name)} />}{selectedDivision.id.startsWith('new-') ? <p className="mt-5 rounded-xl border border-dashed border-[#31556b] p-4 text-sm text-slate-400">Guarda la división para habilitar su plantilla.</p> : <DivisionPlayers editing={rosterActionsEnabled} legacyPlayers={legacyPlayers} invitedPlayers={invitedPlayers} actionKey={actionKey} onRemoveLegacy={(playerId) => void removeLegacyPlayer(playerId)} onRemoveMember={(member) => void removeMember(member)} />}</section><section className="rounded-2xl border border-[#1f4057] bg-[#07131e] p-4 sm:p-5"><div className="flex items-start justify-between gap-3"><div><p className="font-display text-2xl uppercase leading-none">Cuerpo técnico</p><h3 className="mt-1 font-display text-2xl uppercase text-slate-200">{selectedDivision.name}</h3></div>{editing && canManageDivisions && <button type="button" onClick={() => toggleInviteForm('staff')} className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#b4ff45] px-3 py-1.5 text-xs font-bold text-[#07131e]"><UserPlus size={14} />Añadir</button>}</div>{editing && canManageDivisions && showStaffForm && !selectedDivision.id.startsWith('new-') && <DivisionInviteForm teamId={teamId} divisionId={selectedDivision.id} members={members} role="entrenador" onSent={() => void loadData(selectedDivision.name)} />}{selectedDivision.id.startsWith('new-') ? <p className="mt-5 rounded-xl border border-dashed border-[#31556b] p-4 text-sm text-slate-400">Guarda la división para añadir cuerpo técnico.</p> : <DivisionStaff editing={editing && canManageDivisions} staff={staff} actionKey={actionKey} onEdit={editStaff} onRemove={(member) => void removeMember(member)} />}</section></div>
        })() : <div className="mt-5 rounded-2xl border border-dashed border-[#31556b] p-6 text-sm text-slate-400">{canManageDivisions ? 'No hay divisiones configuradas. Activa `Editar` y pulsa `Añadir`.' : 'Este equipo todavía no tiene divisiones configuradas. Un directivo debe configurarlas primero.'}</div>}
        {message && <p role="status" className="mt-4 rounded-xl bg-[#07131e] px-4 py-3 text-sm font-semibold text-slate-300">{message}</p>}
      </>}
    </section>
  )
}
