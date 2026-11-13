'use client'

import { Trash2 } from 'lucide-react'
import { useState } from 'react'
import { StyledSelect } from '../styled-select'
import { MemberRole, RosterMember } from './types'
import { editableRoles, roleLabel, roleNames } from './utils'

export function RoleEditorRow({
  member,
  loading,
  onSave,
  onRemove,
}: {
  member: RosterMember
  loading: boolean
  onSave: (member: RosterMember, role: MemberRole, label: string) => Promise<void>
  onRemove: (member: RosterMember) => void
}) {
  const [newRole, setNewRole] = useState<MemberRole>(member.role)
  const [newRoleLabel, setNewRoleLabel] = useState(roleLabel(member.role, member.role_label))

  return (
    <div className="rounded-xl border border-[#29485d] bg-[#07131e] p-3">
      <div className="grid gap-3 sm:grid-cols-[220px_1fr_auto] sm:items-end">
        <StyledSelect label="Rol" value={newRole} onChange={(value) => setNewRole(value as MemberRole)} options={editableRoles.map((role) => ({ value: role, label: roleNames[role] }))} />
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">
          Cargo
          <input
            value={newRoleLabel}
            onChange={(event) => setNewRoleLabel(event.target.value)}
            className="mt-2 h-10 w-full rounded-lg border border-[#31556b] bg-[#071d2c] px-3 text-sm normal-case text-white outline-none focus:border-[#b4ff45]"
          />
        </label>
        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={() => void onSave(member, newRole, newRoleLabel)}
            disabled={loading}
            className="cursor-pointer rounded-lg bg-[#b4ff45] px-3 py-2 text-xs font-bold text-[#07131e] disabled:opacity-50"
          >
            Guardar
          </button>
          <button
            type="button"
            onClick={() => onRemove(member)}
            disabled={loading}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#ff7d88]/50 px-3 py-2 text-xs font-bold text-[#ff9ca5] disabled:opacity-50"
          >
            <Trash2 size={13} />
            Eliminar
          </button>
        </div>
      </div>
    </div>
  )
}
