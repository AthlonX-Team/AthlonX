import type { useTournamentcallupspanelState } from '../../_hooks/use-tournament-callups-panel-state'
import type { createTournamentcallupspanelPart1 } from './part-1'

export function createTournamentcallupspanelPart2(ctx: ReturnType<typeof useTournamentcallupspanelState> & ReturnType<typeof createTournamentcallupspanelPart1>) {
  const { teamStaff, tournamentName, selectedPlayerIds, playerShirtNumbers, setError, selectedFixture, selectedTeam, eligiblePlayers } = ctx

  // Genera el PDF oficial de la convocatoria seleccionada.
  function printCurrentList() {
    if (!selectedTeam || !selectedFixture) return
    const selectedPlayers = eligiblePlayers.filter((player) => selectedPlayerIds.includes(player.player_id))
    if (!selectedPlayers.length) {
      setError('Selecciona al menos un jugador antes de generar el PDF.')
      return
    }
    const escapeHtml = (value: string) =>
      value.replace(
        /[&<>"']/g,
        (character) =>
          ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;',
          })[character] || character
      )
    const generatedDate = new Intl.DateTimeFormat('es-PA', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(new Date())
    const calendarDate = selectedFixture.calendarDate
      ? new Intl.DateTimeFormat('es-PA', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        }).format(new Date(`${selectedFixture.calendarDate}T12:00:00`))
      : 'Fecha por definir'
    const staffMarkup = teamStaff.length
      ? teamStaff
          .map((member) => {
            const label = member.role_label || (member.role === 'entrenador' ? 'Entrenador' : 'Entrenador asistente')
            return `<div class="staff-row"><strong>${escapeHtml(label)}</strong>
              <span>${escapeHtml(member.full_name)}</span></div>`
          })
          .join('')
      : '<p class="empty">Sin cuerpo técnico registrado.</p>'
    const playersMarkup = selectedPlayers
      .map(
        (player, index) => `<tr>
        <td>${index + 1}</td>
        <td class="player-name">${escapeHtml(player.full_name)}</td>
        <td>${escapeHtml(player.position || 'Jugador')}</td>
        <td class="shirt-number">${escapeHtml(playerShirtNumbers[player.player_id] || '--')}</td>
      </tr>`
      )
      .join('')
    const printWindow = window.open('', '_blank', 'width=900,height=1100')
    if (!printWindow) {
      setError('Permite las ventanas emergentes para generar el PDF.')
      return
    }
    printWindow.document.write(`<!doctype html><html lang="es"><head>
        <meta charset="utf-8" />
        <title>Lista de convocados - ${escapeHtml(selectedTeam.name)}</title>
        <style>
          @page { size: A4; margin: 0; }
          * { box-sizing: border-box; }
          body { margin: 0; background: #fff; color: #10151b; }
          .page { width: 210mm; min-height: 297mm; padding: 16mm 15mm; }
          .logos { display: flex; justify-content: space-between; align-items: flex-start; }
          .logos img:first-child { width: 46mm; height: 18mm; object-fit: contain; }
          .logos img:last-child { width: 38mm; height: 20mm; object-fit: contain; }
          h1 { margin: 10mm 0 2mm; text-align: center; font: 700 24px Arial, sans-serif; }
          h2 { margin: 10mm 0 3mm; border-bottom: 2px solid #122436; padding-bottom: 3mm;
            font: 700 15px Arial, sans-serif; text-transform: uppercase; }
          .league { margin: 0; text-align: center; font: 15px Arial, sans-serif; }
          .meta { display: flex; justify-content: center; gap: 8mm; margin-top: 4mm;
            color: #40566b; font: 12px Arial, sans-serif; }
          .staff { margin-top: 10mm; border: 1px solid #c5d3df; padding: 4mm; }
          .staff-row { display: flex; gap: 4mm; padding: 2mm 0; font: 12px Arial, sans-serif; }
          .staff-row strong { width: 42mm; color: #4c8500; }
          .empty { margin: 0; color: #6b7f90; font: 12px Arial, sans-serif; }
          table { width: 100%; border-collapse: collapse; font: 11px Arial, sans-serif; }
          th { padding: 3mm 2mm; border-bottom: 2px solid #122436; text-align: left;
            font-weight: 700; }
          td { padding: 2.8mm 2mm; border-bottom: 1px solid #c5d3df; }
          th:not(.player-name), td:not(.player-name) { text-align: center; }
          .player-name { width: 48%; font-weight: 700; }
          .shirt-number { font-weight: 700; color: #4c8500; }
          .signature { margin-top: 35mm; width: 75mm; border-top: 1px solid #10151b;
            padding-top: 3mm; text-align: center; font: 12px Arial, sans-serif; }
          tr { break-inside: avoid; }
        </style>
      </head><body><main class="page">
        <div class="logos">
          <img src="${window.location.origin}/MarcaAthlonX/MarcaNegro.svg" alt="AthlonX" />
          <img src="${window.location.origin}/upr.png" alt="Organización" />
        </div>
        <h1>Lista de convocados</h1>
        <p class="league">${escapeHtml(tournamentName)}</p>
        <div class="meta"><span>${escapeHtml(selectedTeam.name)}</span>
          <span>Fecha ${selectedFixture.dateNumber}</span><span>${escapeHtml(selectedTeam.division_name)}</span></div>
        <p class="meta">Fecha de generación: ${escapeHtml(generatedDate)} · Jornada: ${escapeHtml(calendarDate)}</p>
        <section class="staff"><h2>Cuerpo técnico</h2>${staffMarkup}</section>
        <section><h2>Jugadores convocados</h2><table>
          <thead><tr><th>#</th><th class="player-name">Nombre</th><th>Posición</th>
            <th>Camiseta</th></tr></thead><tbody>${playersMarkup}</tbody>
        </table></section>
        <div class="signature">Firma del equipo</div>
      </main></body></html>`)
    printWindow.document.close()
    printWindow.focus()
    window.setTimeout(() => {
      printWindow.print()
      printWindow.close()
    }, 400)
  }

  return {
    printCurrentList,
  }
}
