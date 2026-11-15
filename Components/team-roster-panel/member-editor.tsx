'use client'

import { Edit3 } from 'lucide-react'
import { RoleEditorRow } from './role-editor-row'
import { MemberRole, RosterMember } from './types'
import { memberKey } from './utils'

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
    <section className="mt-4 rounded-xl border border-[var(--ax-accent-line)] bg-[var(--ax-surface-raised)] p-4">
      <div className="flex items-start gap-3 border-b border-[var(--ax-line)] pb-5">
        <Edit3 className="mt-0.5 text-[var(--ax-accent-text)]" size={20} />
        <div>
          <p className="text-xs font-bold uppercase tracking-[.2em] text-[var(--ax-accent-text)]">Administración del equipo</p>
          <h4 className="mt-1 font-heading text-xl font-bold uppercase">Definir miembros</h4>
          <p className="mt-2 text-sm leading-6 text-[var(--ax-muted)]">Modifica el rol o elimina una relación de esta persona con el equipo.</p>
        </div>
      </div>

      <div className="mt-5 space-y-3">
        {members.map((member) => (
          <RoleEditorRow key={memberKey(member)} member={member} loading={loading} onSave={onSave} onRemove={onRemove} />
        ))}
      </div>

      <button
        type="button"
        onClick={onCancel}
        disabled={loading}
        className={[
          'mt-4 cursor-pointer rounded-lg border border-[var(--ax-line-strong)] px-3 py-2 text-xs font-bold',
          'text-[var(--ax-text-secondary)] hover:border-[var(--ax-accent)] hover:text-[var(--ax-text)]',
        ].join(' ')}
      >
        Cerrar edición
      </button>
    </section>
  )
}
