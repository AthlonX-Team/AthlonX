'use client'

import { Users } from 'lucide-react';
import { AddMemberForm } from '../../../add-member-form';
import { PersonCard } from '../../../person-card';
import { editableRoles } from '../../../utils';
import type { TeamrosterpanelVm } from '../hooks/use-team-roster-panel-state';

export function TeamrosterpanelBlock1({ vm }: { vm: TeamrosterpanelVm }) {
  const { teamId, roster, adding, setAdding, editingUserId, setEditingUserId, message, loading, loadRoster, startAdding, updateRole, removeRole, people } = vm
  return (
    <>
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
    </>
  )
}
