import { normalizeFixtureRecesses } from '../_lib/fixture-helpers/schedule-order'
import type { useFixtureListState } from '../_hooks/use-fixture-list-state'
import type { createFixtureDerived } from './fixture-list-derived'
import type { createFixtureRecessActions } from './fixture-match-actions'
import type { createFixtureDateActions } from './fixture-date-actions'

export function createFixturePrint(
  ctx: ReturnType<typeof useFixtureListState> & ReturnType<typeof createFixtureDerived> & ReturnType<typeof createFixtureRecessActions> & ReturnType<typeof createFixtureDateActions>
) {
  const { courtsCount, fixtureGroups, fixtureRecords, setMessage, tournament, teams, matches } = ctx

  // Escapa valores dinámicos antes de insertarlos en el documento de impresión.
  function escapePrintValue(value: string) {
    return value.replace(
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
  }

  // Genera el fixture en una ventana independiente para excluir el layout del torneo.
  function printFixture(date: number, showListings: boolean) {
    const fixture = fixtureGroups.find((item) => item.date === date)
    if (!fixture) return
    const fixtureRecord = fixtureRecords.find((item) => item.date_number === date)
    const recesses = normalizeFixtureRecesses(fixtureRecord?.recesses, fixtureRecord?.id || `date-${date}`).filter((recess) => recess.time)
    const divisionGroups = Array.from(new Map(fixture.matches.map((match) => [match.division_id, match.division_name || 'General'])).entries())
    const divisionMarkup = showListings
      ? divisionGroups
          .map(([divisionId, divisionName]) => {
            const divisionTeams = teams.filter((team) => team.division_id === divisionId && fixture.matches.some((match) => match.local_team_id === team.id || match.visitor_team_id === team.id))
            const teamMarkup = divisionTeams.map((team) => `<div class="team">${escapePrintValue(team.name)}</div>`).join('')
            return `<div class="division"><h2>${escapePrintValue(divisionName)}</h2>${teamMarkup}</div>`
          })
          .join('')
      : ''
    const matchMarkup = fixture.matches
      .map(
        (match, index) => `<tr>
      <td>Partido ${index + 1}</td>
      <td>${escapePrintValue(match.scheduled_time?.slice(0, 5) || 'Hora por definir')}</td>
      ${courtsCount > 1 ? `<td>${match.court_number ? `Cancha ${match.court_number}` : 'Sin cancha'}</td>` : ''}
      <td>${escapePrintValue(match.division_name || 'General')}</td>
      <td class="bold">${escapePrintValue(match.local_team_name)} vs. ${escapePrintValue(match.visitor_team_name)}</td>
    </tr>`
      )
      .join('')
    const recessMarkup = recesses.map((recess) => `<p class="recess">RECESO · ${escapePrintValue(recess.time || '')}</p>`).join('')
    const isFootballFixture = tournament.discipline?.code === 'futbol'
    const headerLogoMarkup = isFootballFixture
      ? '<div class="logos football-logo"><img src="/MarcaAthlonX/MarcaNegro.svg" alt="AthlonX" /></div>'
      : '<div class="logos"><img src="/MarcaAthlonX/MarcaNegro.svg" alt="AthlonX" />' + '<img src="/upr.png" alt="Organización" /></div>'
    const calendarDate = fixture.matches[0]?.calendar_date
      ? new Date(`${fixture.matches[0].calendar_date}T00:00:00`).toLocaleDateString('es-PA', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        })
      : 'Fecha por definir'
    const printWindow = window.open('', '_blank', 'width=900,height=1100')
    if (!printWindow) {
      setMessage('Permite las ventanas emergentes para generar el PDF.')
      return
    }
    printWindow.document.write(`<!doctype html><html lang="es"><head><meta charset="utf-8" />
      <title>Fixture ${escapePrintValue(tournament.name)}</title>
      <style>
        @page { size: letter; margin: 0; }
        * { box-sizing: border-box; }
        body { margin: 0; background: #fff; color: #111827; font-family: Arial, sans-serif; }
        .page { width: 8.5in; min-height: 11in; padding: 0.42in 0.45in; }
        .logos { display: flex; justify-content: space-between; align-items: flex-start; }
        .football-logo { justify-content: center; }
        .logos img:first-child { width: 1.35in; height: 0.6in; object-fit: contain; object-position: left; }
        .football-logo img:first-child { object-position: center; }
        .logos img:last-child { width: 1.1in; height: 0.6in; object-fit: contain; object-position: right; }
        h1 { margin: 0.32in 0 0.08in; text-align: center; color: #111827; font-size: 22px; font-weight: 900; text-transform: uppercase; }
        .subtitle { margin: 0; text-align: center; color: #111827; font-size: 14px; }
        .divisions { display: grid; grid-template-columns: repeat(3, 1fr); gap: 0.16in; margin-top: 0.48in; }
        .division h2 { margin: 0 0 8px; text-align: center; color: #111827; font-size: 11px; font-weight: 900; text-transform: uppercase; }
        .team { border: 1px solid #b8c9dc; padding: 6px 4px; text-align: center; color: #111827; font-size: 12px; }
        .schedule-title { margin: 0.42in 0 0; padding-bottom: 8px; border-bottom: 2px solid #111827; text-align: center; color: #111827; font-size: 11px; font-weight: 900; text-transform: uppercase; }
        table { width: 100%; margin-top: 0.18in; border-collapse: collapse; table-layout: fixed; font-size: 11px; }
        th, td { padding: 7px 6px; border-bottom: 1px solid #b8c9dc; text-align: left; vertical-align: middle; }
        th { border-bottom: 2px solid #111827; color: #111827; font-weight: 900; }
        th:nth-child(1), td:nth-child(1) { width: 18%; }
        th:nth-child(2), td:nth-child(2) { width: 18%; }
        th:nth-child(3), td:nth-child(3) { width: 16%; }
        th:nth-child(4), td:nth-child(4) { width: 16%; }
        .bold { font-weight: 700; }
        .recess { margin: 14px 0 0; text-align: center; color: #111827; font-size: 11px; font-weight: 900; }
        @media print { .page { page-break-inside: avoid; } tr, .division { page-break-inside: avoid; } }
      </style></head><body><main class="page">
      ${headerLogoMarkup}
      <h1>Fixture ${escapePrintValue(tournament.name)}</h1>
      <p class="subtitle">${escapePrintValue(tournament.modality?.name || 'Competencia')} · Fecha ${date} · ${escapePrintValue(calendarDate)}</p>
      ${showListings ? `<div class="divisions">${divisionMarkup}</div>` : ''}
      <h2 class="schedule-title">Cronograma de partidos</h2>
      <table><thead><tr><th>Partido</th><th>Horario</th>${courtsCount > 1 ? '<th>Cancha</th>' : ''}<th>División</th><th>Enfrentamiento</th></tr></thead>
      <tbody>${matchMarkup}</tbody></table>${recessMarkup}</main></body></html>`)
    printWindow.document.close()
    printWindow.focus()
    window.setTimeout(() => {
      printWindow.print()
      printWindow.close()
    }, 400)
  }

  return {
    escapePrintValue,
    printFixture,
  }
}
