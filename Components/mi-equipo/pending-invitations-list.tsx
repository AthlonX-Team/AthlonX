'use client'

import { X } from 'lucide-react'
import { useState } from 'react'
import { supabase } from '../../lib/supabase'
import { Avatar, Badge, Button, IconButton, Notice } from './ui'
import { PendingInvitation } from './use-team-roster/types'
import { roleNames } from './use-team-roster/utils/utils'

export function PendingInvitationsList({ invitations, reload }: { invitations: PendingInvitation[]; reload: () => Promise<void> }) {
  const [confirmingId, setConfirmingId] = useState<string | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [error, setError] = useState('')

  async function cancelInvitation(invitation: PendingInvitation) {
    if (!supabase) return
    setBusyId(invitation.id)
    setError('')
    const { error: rpcError } = await supabase.rpc('team_cancel_member_invitation', { p_request: invitation.id })
    setBusyId(null)
    if (rpcError) {
      setError(rpcError.message)
      return
    }
    setConfirmingId(null)
    await reload()
  }

  return (
    <div>
      <p className="text-xs font-semibold text-[var(--ax-muted)]">Invitaciones pendientes</p>
      <ul className="mt-1">
        {invitations.map((invitation) => {
          const confirming = confirmingId === invitation.id
          const busy = busyId === invitation.id
          return (
            <li key={invitation.id} className="py-3">
              <div className="flex items-center gap-3">
                <Avatar name={invitation.fullName} src={invitation.avatarUrl} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-[var(--ax-text)]">{invitation.fullName}</p>
                  <p className="truncate text-xs text-[var(--ax-muted)]">{invitation.roleLabel || roleNames[invitation.role]}</p>
                </div>
                <Badge tone="warning">Pendiente</Badge>
                <IconButton icon={X} label={`Cancelar la invitación a ${invitation.fullName}`} size={36}
                  onClick={() => setConfirmingId(confirming ? null : invitation.id)} aria-expanded={confirming} />
              </div>
              {confirming && (
                <div role="alertdialog" aria-label={`Cancelar la invitación a ${invitation.fullName}`}
                  className="ax-drop-in mt-3 flex w-full min-w-0 flex-col gap-4 rounded-[14px] border border-[var(--ax-danger-line)] bg-[var(--ax-danger-soft)] p-4">
                  <p className="text-sm font-semibold leading-5 text-[var(--ax-text)] [overflow-wrap:anywhere]">¿Cancelar la invitación a {invitation.fullName}?</p>
                  <div className="flex flex-wrap justify-end gap-2">
                    <Button variant="ghost" size="sm" onClick={() => setConfirmingId(null)} disabled={busy}>Volver</Button>
                    <Button variant="danger" size="sm" onClick={() => void cancelInvitation(invitation)} disabled={busy}>
                      {busy ? 'Cancelando…' : 'Cancelar invitación'}
                    </Button>
                  </div>
                </div>
              )}
            </li>
          )
        })}
      </ul>
      {error && <Notice tone="danger" icon={X}>{error}</Notice>}
    </div>
  )
}
