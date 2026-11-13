'use client'

import { Users, UserPlus, X } from 'lucide-react'
import { InvitePanel } from '../invite-panel'
import { Button, EmptyState, Notice } from '../ui'
import { TeamDivision, TeamMember } from '../use-team-roster/types'
import { DivisionManager } from './division-manager'

// Paneles desplegables de la plantilla: gestionar divisiones o invitar jugadores.
export function TeamRosterPanels({
  teamId,
  divisions,
  members,
  panel,
  setPanel,
  activeDivisionId,
  countFor,
  setMessage,
  reload,
}: {
  teamId: string
  divisions: TeamDivision[]
  members: TeamMember[]
  panel: 'invite' | 'divisions' | null
  setPanel: (panel: 'invite' | 'divisions' | null) => void
  activeDivisionId: string | null
  countFor: (id: string) => number
  setMessage: (text: string) => void
  reload: () => Promise<void>
}) {
  return (
    <>
      {panel === 'divisions' && (
        <DivisionManager
          teamId={teamId}
          divisions={divisions}
          countFor={countFor}
          onClose={() => setPanel(null)}
          onSaved={async (text) => {
            setMessage(text)
            setPanel(null)
            await reload()
          }}
        />
      )}
      {panel === 'invite' && (
        <InvitePanel
          teamId={teamId}
          divisions={divisions}
          members={members}
          title="Añadir jugador"
          roles={['atleta']}
          defaultRole="atleta"
          defaultDivisionId={activeDivisionId}
          onClose={() => setPanel(null)}
          onSent={() => void reload()}
        />
      )}
    </>
  )
}

// Aviso de la última acción sobre la plantilla, con botón para cerrarlo.
export function TeamRosterMessage({ message, onClose }: { message: string; onClose: () => void }) {
  return (
    <Notice
      tone="neutral"
      icon={Users}
      action={
        <button type="button" onClick={onClose} aria-label="Cerrar aviso" className="cursor-pointer text-[var(--ax-muted)] hover:text-[var(--ax-text)]">
          <X size={15} />
        </button>
      }
    >
      {message}
    </Notice>
  )
}

// Sin jugadores en la división activa, o sin coincidencias con la búsqueda.
export function TeamRosterEmpty({
  normalized,
  query,
  tabName,
  canInvite,
  onInvite,
}: {
  normalized: string
  query: string
  tabName?: string
  canInvite: boolean
  onInvite: () => void
}) {
  if (normalized) {
    return (
      <p className="rounded-[14px] border border-dashed border-[var(--ax-line-strong)] p-5 text-center text-[13px] text-[var(--ax-muted)]">
        Nadie en {tabName} coincide con “{query}”.
      </p>
    )
  }
  return (
    <EmptyState
      icon={Users}
      title={`${tabName} aún no tiene jugadores`}
      description="Invita a jugadores registrados en AthlonX; aparecerán aquí cuando acepten la invitación."
      action={
        canInvite && (
          <Button variant="secondary" size="sm" icon={UserPlus} onClick={onInvite}>
            Invitar jugadores
          </Button>
        )
      }
    />
  )
}
