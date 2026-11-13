'use client'

import { Edit3, Trash2 } from 'lucide-react'
import { DivisionMember } from './types'
import { roleNames } from './utils'

export function DivisionStaff({
  editing,
  staff,
  actionKey,
  onEdit,
  onRemove,
}: {
  editing: boolean
  staff: DivisionMember[]
  actionKey: string
  onEdit: (member: DivisionMember) => void
  onRemove: (member: DivisionMember) => void
}) {
  if (!staff.length) return <p className="mt-5 rounded-xl border border-dashed border-[#31556b] p-4 text-sm text-slate-500">Aún no hay cuerpo técnico en esta división.</p>
  return (
    <div className="mt-5 space-y-3">
      {staff.map((member) => (
        <article key={`${member.user_id}-${member.role}`} className="rounded-xl border border-[#1f4057] bg-[#0b1d2c] p-3">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-md bg-[#b4ff45] font-bold text-[#07131e]">
              {member.avatar_url ? <img src={member.avatar_url} alt={`Foto de ${member.full_name}`} className="h-full w-full object-cover" /> : member.full_name.slice(0, 1).toUpperCase()}
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-white">{member.full_name}</p>
              <p className="truncate text-[11px] text-slate-400">{member.username ? `@${member.username}` : member.athlonx_code || 'Perfil registrado'}</p>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            <span className="rounded border border-[#31556b] px-2 py-1 text-[10px] font-semibold text-slate-300">{roleNames[member.role]}</span>
            {member.role_label && member.role_label !== roleNames[member.role] && (
              <span className="rounded border border-[#31556b] px-2 py-1 text-[10px] font-semibold text-slate-300">{member.role_label}</span>
            )}
          </div>
          {editing && (
            <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-3">
              <button type="button" onClick={() => onEdit(member)} className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-bold text-slate-300 hover:text-white">
                <Edit3 size={13} />
                Editar
              </button>
              <button
                type="button"
                onClick={() => onRemove(member)}
                disabled={actionKey === `member-${member.user_id}-${member.role}`}
                className="cursor-pointer text-slate-500 hover:text-red-300 disabled:opacity-50"
              >
                <Trash2 size={14} />
              </button>
            </div>
          )}
        </article>
      ))}
    </div>
  )
}
