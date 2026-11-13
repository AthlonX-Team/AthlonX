import { RosterPlayer } from '../types';

export function announceTeamChange() {
  window.dispatchEvent(new CustomEvent('athlonx-team-members-change'))
}
export function sortPlayers(players: RosterPlayer[]) {
  return [...players].sort((a, b) => {
    if (a.pending !== b.pending) return a.pending ? 1 : -1
    if (a.shirtNumber !== null && b.shirtNumber !== null && a.shirtNumber !== b.shirtNumber) return a.shirtNumber - b.shirtNumber
    if (a.shirtNumber === null && b.shirtNumber !== null) return 1
    if (a.shirtNumber !== null && b.shirtNumber === null) return -1
    return a.fullName.localeCompare(b.fullName, 'es')
  })
}
