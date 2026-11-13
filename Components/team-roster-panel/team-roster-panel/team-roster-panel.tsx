'use client'

import { Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import { supabase } from '../../../lib/supabase'
import { AddMemberForm } from '../add-member-form';
import { PersonCard } from '../person-card';
import { MemberRole, RosterMember } from '../types';
import { editableRoles, groupRosterByPerson, memberKey } from '../utils';

export function TeamRosterPanel({ teamId }: { teamId?: string }) {
  const [roster, setRoster] = useState<RosterMember[]>([])
  const [adding, setAdding] = useState(false)
  const [editingUserId, setEditingUserId] = useState<string | null>(null)
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  async function loadRoster() {
    if (!supabase || !teamId) {
      setRoster([])
      return
    }

    const { data, error } = await supabase.rpc('get_team_members_for_manager', {
      p_team_id: teamId,
    })

    if (error) {
      setMessage(error.message)
      return
    }

    const uniqueRoster = Array.from(
      new Map(
        ((data ?? []) as RosterMember[]).map((member) => [memberKey(member), member]),
      ).values(),
    )
    setRoster(uniqueRoster)
  }

  useEffect(() => {
    void loadRoster()

    const refreshMembers = () => void loadRoster()
    const openMemberEditor = (event: Event) => {
      const detail = (event as CustomEvent<{ teamId?: string; userId?: string }>).detail
      if (detail?.teamId === teamId && detail.userId) {
        setAdding(false)
        setEditingUserId(detail.userId)
      }
    }

    window.addEventListener('athlonx-team-members-change', refreshMembers)
    window.addEventListener('athlonx-team-members-edit', openMemberEditor)
    return () => {
      window.removeEventListener('athlonx-team-members-change', refreshMembers)
      window.removeEventListener('athlonx-team-members-edit', openMemberEditor)
    }
  }, [teamId])

  function startAdding() {
    setAdding((current) => !current)
    setEditingUserId(null)
    setMessage('')
  }

  async function updateRole(member: RosterMember, newRole: MemberRole, newRoleLabel: string) {
    if (!supabase || !teamId) return

    setLoading(true)
    setMessage('')
    const { error } = await supabase.rpc('update_team_member_role', {
      p_team_id: teamId,
      p_user_id: member.user_id,
      p_current_role: member.role,
      p_new_role: newRole,
      p_role_label: newRoleLabel,
    })

    if (error) {
      setMessage(error.message)
      setLoading(false)
      return
    }

    setEditingUserId(null)
    setMessage('El rol de la persona fue actualizado.')
    await loadRoster()
    window.dispatchEvent(new CustomEvent('athlonx-team-members-change'))
    setLoading(false)
  }

  async function removeRole(member: RosterMember) {
    if (!supabase || !teamId || member.role === 'owner') return
    const confirmed = window.confirm(`¿Seguro deseas eliminar a "${member.full_name}"?`)
    if (!confirmed) return

    setLoading(true)
    setMessage('')
    const { error } = await supabase.rpc('remove_team_member_role', {
      p_team_id: teamId,
      p_user_id: member.user_id,
      p_role: member.role,
    })

    if (error) {
      setMessage(error.message)
      setLoading(false)
      return
    }

    if (editingUserId === member.user_id) {
      setEditingUserId(null)
    }
    setMessage('La persona fue eliminada de ese rol.')
    await loadRoster()
    window.dispatchEvent(new CustomEvent('athlonx-team-members-change'))
    setLoading(false)
  }

  const people = groupRosterByPerson(roster)

  return (
    <section id="plantilla" className="rounded-3xl border border-[#1f4057] bg-[#0b1d2c] p-6 sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[.2em] text-[#b4ff45]">Gestión de personas</p>
          <h3 className="mt-2 font-display text-3xl uppercase">Miembros del equipo</h3>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-400">
            Una misma persona puede aparecer en la plantilla, el cuerpo técnico y la directiva con roles independientes.
          </p>
        </div>
        <Users className="text-[#b4ff45]" size={27} />
      </div>

      {!teamId ? (
        <div className="mt-7 rounded-2xl border border-dashed border-[#31556b] p-5 text-sm text-slate-400">
          Este equipo todavía no tiene una cuenta vinculada para gestionar sus miembros.
        </div>
      ) : (
        <div className="mt-7 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#29485d] bg-[#07131e] p-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-[.2em] text-[#b4ff45]">Personas vinculadas</p>
              <p className="mt-1 text-sm text-slate-400">Cada persona aparece una sola vez, aunque tenga varios roles.</p>
            </div>
            <button type="button" onClick={startAdding} className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#b4ff45] px-4 py-2.5 text-sm font-bold text-[#07131e] transition hover:bg-[#d0ff8c]">
              <Users size={16} />
              Añadir
            </button>
          </div>

          {adding && (
            <AddMemberForm
              key={teamId}
              teamId={teamId}
              initialRole="atleta"
              allowedRoles={editableRoles}
              roster={roster}
              onDone={() => {
                setAdding(false)
                void loadRoster()
              }}
            />
          )}

          {people.length ? (
            <div className="grid gap-3 sm:grid-cols-2">
              {people.map((person) => (
                <PersonCard
                  key={person.user_id}
                  person={person}
                  editing={editingUserId === person.user_id}
                  loading={loading}
                  onEdit={() => setEditingUserId((current) => current === person.user_id ? null : person.user_id)}
                  onCancel={() => setEditingUserId(null)}
                  onSave={updateRole}
                  onRemove={(member) => void removeRole(member)}
                />
              ))}
            </div>
          ) : (
            <p className="rounded-2xl border border-dashed border-[#31556b] p-5 text-sm text-slate-500">
              Todavía no hay personas vinculadas a este equipo.
            </p>
          )}
        </div>
      )}

      {message && (
        <p role="status" className="mt-5 rounded-xl bg-[#07131e] px-4 py-3 text-sm font-semibold text-slate-300">
          {message}
        </p>
      )}
    </section>
  )
}
