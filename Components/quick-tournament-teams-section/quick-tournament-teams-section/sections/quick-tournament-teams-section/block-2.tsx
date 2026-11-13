import type { QuicktournamentteamssectionVm } from '../../_hooks/use-quick-tournament-teams-section-state'
import { QuickTeamCard } from './quick-team-card'

export function QuicktournamentteamssectionBlock2({ vm }: { vm: QuicktournamentteamssectionVm }) {
  const { groupedTeams } = vm
  return (
    <>
      <div className="space-y-3">
        {groupedTeams.length ? groupedTeams.map((team) => <QuickTeamCard key={team.id} vm={vm} team={team} />) : <p className="text-sm text-[var(--ax-muted)]">Todavía no hay equipos inscritos.</p>}
      </div>
    </>
  )
}
