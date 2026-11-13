// Descarga la convocatoria como texto: equipo, fecha, división y jugadores con su número de camiseta.
export function downloadCallupList({
  team,
  dateNumber,
  players,
  shirtNumbers,
}: {
  team: { name: string; division_name: string }
  dateNumber: number
  players: { player_id: string; full_name: string }[]
  shirtNumbers: Record<string, string>
}) {
  const content = [
    `AthlonX - ${team.name}`,
    `Fecha ${dateNumber} - ${team.division_name}`,
    '',
    ...players.map((player, index) => `${index + 1}. ${player.full_name} (#${shirtNumbers[player.player_id] || '--'})`),
  ].join('\n')
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = `convocatoria-fecha-${dateNumber}-${team.name.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}.txt`
  anchor.click()
  URL.revokeObjectURL(url)
}
