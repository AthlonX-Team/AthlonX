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
    <div className="rounded-xl border border-[var(--ax-line)] bg-[var(--ax-surface-sunken)] p-3">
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
          labelClassName="block text-xs font-bold uppercase tracking-wider text-[var(--ax-muted)]"
          inputClassName={[
            'mt-2 h-10 w-full rounded-lg border border-[var(--ax-line-strong)] bg-[var(--ax-surface-raised)] px-3 text-sm',
            'normal-case text-[var(--ax-text)] outline-none focus:border-[var(--ax-accent)]',
          ].join(' ')}
        />
        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={() => void onSave(member, newRole, newRoleLabel)}
            disabled={loading || missingPosition}
            className="cursor-pointer rounded-lg bg-[var(--ax-accent)] px-3 py-2 text-xs font-bold text-[var(--ax-on-accent)] disabled:opacity-50"
          >
            Guardar
          </button>
          <button
            type="button"
            onClick={() => onRemove(member)}
            disabled={loading}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[var(--ax-danger-line)] px-3 py-2 text-xs font-bold text-[var(--ax-danger-text)] disabled:opacity-50"
          >
            <Trash2 size={13} />
            Eliminar
          </button>
        </div>
      </div>
    </div>
  )
}
