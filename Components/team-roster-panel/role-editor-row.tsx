'use client'

import { Trash2 } from 'lucide-react'
import { useState } from 'react'
import { StyledSelect } from '../styled-select'
import { MemberRole, RosterMember } from './types'
import { editableRoles, roleLabel, roleNames } from './utils'
import { StaffCargoField } from './staff-cargo-field'
import { useStaffPositions } from '../mi-equipo/use-staff-positions'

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
  const positions = useStaffPositions()
  const missingPosition = newRole === 'staff' && !positions.includes(newRoleLabel)

  return (
    <div className="rounded-xl border border-[#29485d] bg-[#07131e] p-3">
      <div className="grid gap-3 sm:grid-cols-[220px_1fr_auto] sm:items-end">
        <StyledSelect label="Rol" value={newRole} onChange={(value) => {
            setNewRole(value as MemberRole)
            if (value === 'staff') setNewRoleLabel(positions[0] ?? '')
          }} options={editableRoles.map((role) => ({ value: role, label: roleNames[role] }))} />
        <StaffCargoField
          role={newRole}
          value={newRoleLabel}
          onChange={setNewRoleLabel}
          positions={positions}
          label="Cargo"
          labelClassName="block text-xs font-bold uppercase tracking-wider text-slate-400"
          inputClassName="mt-2 h-10 w-full rounded-lg border border-[#31556b] bg-[#071d2c] px-3 text-sm normal-case text-white outline-none focus:border-[#b4ff45]"
        />
        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={() => void onSave(member, newRole, newRoleLabel)}
            disabled={loading || missingPosition}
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
