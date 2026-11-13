import { PrintDivision, PrintDocument, ResultLetter } from './types'

export const paper = {
  surface: '#ffffff',
  raised: '#f5f8fb',
  line: '#d3dde6',
  text: '#0b1d2c',
  secondary: '#26394a',
  muted: '#5b7185',
  accent: '#b4ff45',
  accentText: '#3f7d00',
  accentSoft: 'rgba(63,125,0,.10)',
  warningSoft: 'rgba(255,170,0,.14)',
  warningText: '#8a5a00',
  dangerText: '#b4232f',
  dangerSoft: 'rgba(180,35,47,.08)',
  band: '#0b1d2c',
  bandText: '#e8eef3',
  bandMuted: '#91a8ba',
}

// Paleta oscura de la imagen para compartir.
export const night = {
  bg: '#061019',
  surface: '#0b1d2c',
  raised: '#102536',
  line: '#1f4057',
  lineStrong: '#31556b',
  text: '#e8eef3',
  secondary: '#c9d6e0',
  muted: '#91a8ba',
  accent: '#b4ff45',
  accentLine: 'rgba(180,255,69,.35)',
  onAccent: '#07131e',
  danger: '#ff9ca5',
}
export function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' })[character] || character)
}
export function initialsOf(name: string) {
  return (
    name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join('')
      .toUpperCase() || 'AX'
  )
}
export function signed(value: number) {
  return value > 0 ? `+${value}` : value < 0 ? `−${Math.abs(value)}` : '0'
}

// Fuentes del panel (Inter y Bebas Neue locales) para usarlas en la ventana de impresión.
export function pageFonts() {
  const style = getComputedStyle(document.body)
  const body = style.getPropertyValue('--font-inter').trim() || 'Arial'
  const display = style.getPropertyValue('--font-bebas-neue').trim() || 'Arial Narrow'
  const faces: string[] = []
  for (const sheet of Array.from(document.styleSheets)) {
    let rules: CSSRuleList
    try {
      rules = sheet.cssRules
    } catch {
      continue
    }
    for (const rule of Array.from(rules)) {
      // Las URL de las fuentes son relativas a la hoja de estilos: se vuelven absolutas.
      if (rule instanceof CSSFontFaceRule)
        faces.push(rule.cssText.replace(/url\((["']?)([^"')]+)\1\)/g, (_, quote: string, url: string) => `url(${quote}${new URL(url, sheet.href || window.location.href).href}${quote})`))
    }
  }
  return { body, display, faces: faces.join('\n') }
}
export function crestMarkup(doc: PrintDocument, size: 'lg' | 'sm') {
  return doc.crestUrl ? `<img class="crest ${size}" src="${escapeHtml(doc.crestUrl)}" alt="" />` : `<span class="monogram ${size}">${escapeHtml(doc.monogram)}</span>`
}
export function resultPills(recent: ResultLetter[]) {
  if (!recent.length) return '<span class="dash">—</span>'
  return recent.map((letter) => `<span class="pill ${letter}">${letter}</span>`).join('')
}
export function tableMarkup(doc: PrintDocument, division: PrintDivision, compact: boolean) {
  const showRecent = doc.options.recent && !compact
  const zone = doc.options.zone && division.started ? division.zone : 0
  const showAdjustment = division.rows.some((row) => row.adjustment)
  const columns = (showRecent ? 11 : 10) + (showAdjustment ? 1 : 0)
  const rows = division.rows
    .map((row, index) => {
      const qualified = index < zone
      const diff = row.pointsFor - row.pointsAgainst
      const cut = zone && index === zone ? `<tr class="cut"><td colspan="${columns}"><b>${escapeHtml(division.zoneLabel)}</b></td></tr>` : ''
      return `${cut}<tr class="${qualified ? 'in' : ''}">
      <td class="pos"><i></i>${index + 1}</td>
      <td class="team">${compact ? '' : `<span class="badge">${row.logoUrl ? `<img src="${escapeHtml(row.logoUrl)}" alt="" />` : escapeHtml(initialsOf(row.name))}</span>`}${escapeHtml(row.name)}</td>
      <td>${row.played}</td><td>${row.wins}</td><td>${row.draws}</td><td>${row.losses}</td>
      <td class="soft">${row.pointsFor}</td><td class="soft">${row.pointsAgainst}</td>
      <td class="diff ${diff > 0 ? 'up' : diff < 0 ? 'down' : ''}">${signed(diff)}</td>
      ${showAdjustment ? `<td class="adj ${row.adjustment > 0 ? 'up' : row.adjustment < 0 ? 'down' : ''}">${row.adjustment ? signed(row.adjustment) : '—'}</td>` : ''}
      <td class="pts">${row.points < 0 ? `−${Math.abs(row.points)}` : row.points}</td>
      ${showRecent ? `<td class="recent">${resultPills(row.recent)}</td>` : ''}
    </tr>`
    })
    .join('')
  const scored = doc.isFootball ? ['GF', 'GC'] : ['PF', 'PC']
  return `<table class="${compact ? 'compact' : ''}">
    <colgroup><col class="c-pos" /><col /><col class="c-n" /><col class="c-n" /><col class="c-n" /><col class="c-n" /><col class="c-w" /><col class="c-w" />
    <col class="c-d" />${showAdjustment ? '<col class="c-a" />' : ''}<col class="c-p" />${showRecent ? '<col class="c-r" />' : ''}</colgroup>
    <thead><tr><th>#</th><th class="team">Equipo</th><th>PJ</th><th>G</th><th>E</th><th>P</th><th>${scored[0]}</th><th>${scored[1]}</th><th>Dif</th>${showAdjustment ? '<th>Ajuste</th>' : ''}
    <th class="pts">Pts</th>${showRecent ? '<th>Últimos</th>' : ''}</tr></thead>
    <tbody>${rows || `<tr><td colspan="${columns}" class="empty">Todavía no hay equipos en esta división.</td></tr>`}</tbody>
  </table>`
}
export function footerMarkup(doc: PrintDocument, page: string) {
  return `<footer><span><i></i>Generado con AthlonX · athlonx.world</span><span>${escapeHtml(doc.printedLabel)}${page}</span></footer>`
}
export function headerMarkup(doc: PrintDocument) {
  return `<header class="head">
    ${crestMarkup(doc, 'lg')}
    <div class="league">
      <p class="eyebrow">${escapeHtml(doc.organizationName)}</p>
      <h1>${escapeHtml(doc.tournamentName)}</h1>
      <p class="sub">${escapeHtml(doc.subtitle)}</p>
    </div>
    <div class="brand"><img src="${window.location.origin}/MarcaAthlonX/MarcaHorizontalClara.svg" alt="AthlonX" /><span>Documento oficial</span></div>
  </header><div class="rule"></div>`
}
export function notesMarkup(doc: PrintDocument, division: PrintDivision) {
  const boxes: string[] = []
  if (doc.options.notes) {
    const lines = [
      ...division.adjustments.map(
        (item) =>
          `<p class="${item.amount < 0 ? 'danger' : 'plus'}">Ajuste a ${escapeHtml(item.team)}: ${escapeHtml(signed(item.amount))} ${Math.abs(item.amount) === 1
            ? 'punto'
            : 'puntos'}${item.reason
            ? ` · ${escapeHtml(item.reason)}`
            : ''}.</p>`
      ),
      `<p>Desempate: ${escapeHtml(doc.tiebreakLabel)}.</p>`,
      `<p>${doc.isFootball ? 'GF: goles a favor · GC: goles en contra' : 'PF: puntos a favor · PC: puntos en contra'} · Dif: diferencia.</p>`,
    ]
    boxes.push(`<div class="box"><h3>Notas y ajustes</h3>${lines.join('')}</div>`)
  }
  if (doc.options.zone && division.projection.length && division.started) {
    boxes.push(
      `<div class="box"><h3>${escapeHtml(division.projectionTitle)}
      </h3><p>Si la liga terminara hoy:</p>${division.projection.map(([left, right]) => `<p class="strong">${escapeHtml(left)} <span>vs</span> ${escapeHtml(right)}</p>`).join('')}</div>`
    )
  }
  if (doc.options.next && division.nextMatches.length) {
    boxes.push(
      `<div class="box"><h3>${escapeHtml(division.nextDateLabel)}
      </h3>${division.nextMatches.map((match) => `<p class="strong">${escapeHtml(match.local)} <span>vs</span> ${escapeHtml(match.visitor)}${match.detail
          ? ` <em>${escapeHtml(match.detail)}</em>`
          : ''}</p>`).join('')}</div>`
    )
  }
  return boxes.length ? `<div class="boxes">${boxes.join('')}</div>` : ''
}
