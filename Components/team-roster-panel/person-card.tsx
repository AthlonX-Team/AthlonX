'use client'

import { Edit3 } from 'lucide-react';
import { MemberEditor } from './member-editor';
import { MemberRole, RosterMember, RosterPerson } from './types';
import { memberKey, roleLabel } from './utils';

export function PersonCard({
  person,
  editing,
  loading,
  onEdit,
  onCancel,
  onSave,
  onRemove,
}: {
  person: RosterPerson
  editing: boolean
  loading: boolean
  onEdit: () => void
  onCancel: () => void
  onSave: (member: RosterMember, role: MemberRole, label: string) => Promise<void>
  onRemove: (member: RosterMember) => void
}) {
  const canEdit = person.roles.some((member) => member.role !== 'owner')

  return (
    <article className="rounded-2xl border border-[#29485d] bg-[#07131e] p-4">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#b4ff45] font-bold text-[#07131e]">
          {person.avatar_url ? <img src={person.avatar_url} alt={`Foto de ${person.full_name}`} className="h-full w-full object-cover" /> : person.full_name.slice(0, 1).toUpperCase()}
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-white">{person.full_name}</p>
          <p className="truncate text-xs text-slate-400">{person.username ? `@${person.username}` : person.athlonx_code || 'Perfil registrado'}</p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {person.roles.map((member) => (
          <span key={memberKey(member)} className="rounded-md border border-[#31556b] px-2 py-1 text-xs font-semibold text-slate-300">
            {roleLabel(member.role, member.role_label)}
          </span>
        ))}
      </div>

      {canEdit && (
        <button type="button" onClick={onEdit} className="mt-4 inline-flex cursor-pointer items-center gap-1 border-t border-white/10 pt-3 text-xs font-bold text-slate-300 hover:text-white">
          <Edit3 size={13} />
          Editar
        </button>
      )}

      {editing && (
        <MemberEditor
          members={person.roles.filter((member) => member.role !== 'owner')}
          loading={loading}
          onCancel={onCancel}
          onSave={onSave}
          onRemove={onRemove}
        />
      )}
    </article>
  )
}
