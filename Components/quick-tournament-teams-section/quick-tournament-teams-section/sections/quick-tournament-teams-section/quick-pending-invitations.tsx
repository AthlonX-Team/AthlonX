import type { QuicktournamentteamssectionVm } from '../../_hooks/use-quick-tournament-teams-section-state'

// Equipos a los que se envió invitación y todavía no responden.
export function QuickPendingInvitations({ invitations }: { invitations: QuicktournamentteamssectionVm['pendingInvitations'] }) {
  return (
    <>
  {invitations.length > 0 && (
    <div className="rounded-[14px] border border-[var(--ax-accent-line)] bg-[var(--ax-surface)] p-4 sm:p-5">
      <h3 className="font-display text-lg uppercase leading-none tracking-[.02em] text-[var(--ax-text)]">Invitaciones pendientes</h3>
      <p className="mt-1.5 text-[13px] text-[var(--ax-muted)]">Equipos a los que se envió invitación y están esperando respuesta.</p>
      <div className="mt-4 space-y-2">
        {invitations.map((invitation) => (
          <div
            key={`${invitation.team_id}-${invitation.division_id}`}
            className="flex items-center justify-between gap-3 rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface-raised)] px-3.5 py-2.5"
          >
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-[var(--ax-text)]">{invitation.team_name}</p>
              <p className="mt-0.5 text-xs text-[var(--ax-muted)]">{invitation.division_name} · Invitación enviada</p>
            </div>
            <span className="inline-flex shrink-0 rounded-[6px] bg-amber-300/15 px-2 py-1 text-[10px] font-bold uppercase text-amber-300">Pendiente</span>
          </div>
        ))}
      </div>
    </div>
  )}    </>
  )
}
