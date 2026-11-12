'use client'

import { Edit3 } from 'lucide-react';
import { RoleEditorRow } from './role-editor-row';
import { MemberRole, RosterMember } from './types';
import { memberKey } from './utils';

export function MemberEditor({
  members,
  loading,
  onCancel,
  onSave,
  onRemove,
}: {
  members: RosterMember[]
  loading: boolean
  onCancel: () => void
  onSave: (member: RosterMember, role: MemberRole, label: string) => Promise<void>
  onRemove: (member: RosterMember) => void
}) {
  return (
    <section className="mt-4 rounded-xl border border-[#b4ff45]/30 bg-[#0d2730] p-4">
      <div className="flex items-start gap-3 border-b border-[#29485d] pb-5">
        <Edit3 className="mt-0.5 text-[#b4ff45]" size={20} />
        <div>
          <p className="text-xs font-bold uppercase tracking-[.2em] text-[#b4ff45]">Administración del equipo</p>
          <h4 className="mt-1 font-heading text-xl font-bold uppercase">Definir miembros</h4>
          <p className="mt-2 text-sm leading-6 text-slate-400">Modifica el rol o elimina una relación de esta persona con el equipo.</p>
        </div>
      </div>

      <div className="mt-5 space-y-3">
        {members.map((member) => (
          <RoleEditorRow
            key={memberKey(member)}
            member={member}
            loading={loading}
            onSave={onSave}
            onRemove={onRemove}
          />
        ))}
      </div>

      <button type="button" onClick={onCancel} disabled={loading} className="mt-4 cursor-pointer rounded-lg border border-[#31556b] px-3 py-2 text-xs font-bold text-slate-300 hover:border-[#b4ff45] hover:text-white">
        Cerrar edición
      </button>
    </section>
  )
}
