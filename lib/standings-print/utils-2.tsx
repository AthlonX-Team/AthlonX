import { PrintDocument } from './types'
import { crestMarkup, escapeHtml, footerMarkup, headerMarkup, notesMarkup, pageFonts, paper, signed, tableMarkup } from './utils'
import { baseCss } from './base-css'

export function wrap(title: string, css: string, body: string) {
  return `<!doctype html><html lang="es"><head><meta charset="utf-8" /><title>${escapeHtml(title)}</title><style>${css}</style></head><body>${body}
  <script>window.addEventListener('load', function () { (document.fonts ? document.fonts.ready : Promise.resolve()).then(function () { setTimeout(function () { window.print() }, 150) }) });
  window.addEventListener('afterprint', function () { window.close() });</script>
  </body></html>`
}

// PDF oficial: una hoja A4 por división con cabecera completa.
export function officialHtml(doc: PrintDocument, fonts = pageFonts()) {
  const pages = doc.divisions
    .map(
      (division, index) => `<section class="page">
    ${headerMarkup(doc)}
    <div class="band">
      <div><p class="eyebrow">${escapeHtml(division.name)}</p><h2>TABLA DE POSICIONES</h2></div>
      <div class="metas">
        <p>Corte<b>${escapeHtml(division.cutLabel)}</b></p>
        <p>Partidos<b>${escapeHtml(division.progressLabel)}</b></p>
        <p>Actualizado<b>${escapeHtml(doc.updatedLabel)}</b></p>
      </div>
    </div>
    ${
      division.started
        ? `<div class="rules"><span class="label">PUNTUACIÓN</span>${doc.scoring
            .map(([label, value]) => `<span class="chip">${escapeHtml(label)} ${escapeHtml(value)}</span>`)
            .join('')}${doc.options.zone && division.zone
            ? `<span class="legend"><i></i>${escapeHtml(division.zoneLabel)}</span>`
            : ''}</div>`
        : '<div class="notice">Tabla inicial: todavía no hay partidos jugados. Los equipos aparecen en orden alfabético ' +
          'y la zona de clasificación se marca desde la primera fecha.</div>'
    }
    ${tableMarkup(doc, division, false)}
    ${notesMarkup(doc, division)}
    ${footerMarkup(doc, ` · Página ${index + 1} de ${doc.divisions.length}`)}
  </section>`
    )
    .join('')
  return wrap(`${doc.tournamentName} · Tabla de posiciones`, baseCss(fonts), pages)
}

// PDF compacto: todas las divisiones seguidas, con la cabecera reducida.
export function compactHtml(doc: PrintDocument, fonts = pageFonts()) {
  const css = `${baseCss(fonts)}
  .page { gap: 4.2mm; }
  .head.small h1 { font-size: 22px; }
  .division { display: flex; flex-direction: column; gap: 6px; break-inside: avoid; }
  .division-title { display: flex; align-items: center; gap: 10px; }
  .division-title i { width: 4px; height: 16px; border-radius: 2px; background: ${paper.accent}; }
  .division-title h2 { margin: 0; flex: 1; font: 400 19px/1 ${fonts.display}, sans-serif; letter-spacing: .02em; text-transform: uppercase; }
  .division-title span { font-size: 9.5px; color: ${paper.muted}; }
  table.compact tbody td { height: 26px; font-size: 10px; }
  table.compact td.team { font-size: 10.5px; } table.compact td.pts { font-size: 11.5px; }
  table.compact thead th { padding: 6px 0; font-size: 8px; }
  .strip { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 16px; padding: 10px 14px; border-radius: 10px; background: ${paper.raised}; font-size: 9px; color: ${paper.muted}; }
  .strip i { display: inline-block; width: 8px; height: 8px; margin-right: 6px; border-radius: 2px; background: ${paper.accent}; }
  .strip .danger { color: ${paper.dangerText}; } .strip .plus { color: ${paper.accentText}; }`
  const blocks = doc.divisions
    .map(
      (division) => `<div class="division">
    <div class="division-title"><i></i><h2>${escapeHtml(division.name)}</h2><span>${division.rows.length} equipos${division.zone && doc.options.zone
      ? ` · ${escapeHtml(division.zoneLabel.toLowerCase())}: ${division.zone}`
      : ''} · ${escapeHtml(division.cutLabel.toLowerCase())}</span></div>
    ${tableMarkup(doc, division, true)}
  </div>`
    )
    .join('')
  const adjustments = doc.options.notes
    ? doc.divisions
        .flatMap((division) => division.adjustments)
        .map(
          (item) =>
            `<span class="${item.amount < 0 ? 'danger' : 'plus'}">Ajuste a ${escapeHtml(item.team)}: ${escapeHtml(signed(item.amount))}${item.reason ? ` · ${escapeHtml(item.reason)}` : ''}</span>`
        )
        .join('')
    : ''
  const body = `<section class="page">
    <header class="head small">
      ${crestMarkup(doc, 'sm')}
      <div class="league"><h1>${escapeHtml(doc.tournamentName)}</h1><p class="sub">Tabla de posiciones · Todas las divisiones · ${escapeHtml(doc.updatedLabel)}</p></div>
      <div class="brand"><img src="${window.location.origin}/MarcaAthlonX/MarcaHorizontalClara.svg" alt="AthlonX" /></div>
    </header><div class="rule"></div>
    ${blocks}
    <div class="strip">${doc.options.zone ? '<span><i></i>Zona de clasificación</span>' : ''}<span>${doc.scoring
      .map(([label, value]) => `${escapeHtml(label)} ${escapeHtml(value)}`)
      .join(' · ')}</span>${adjustments}</div>
    ${footerMarkup(doc, '')}
  </section>`
  return wrap(`${doc.tournamentName} · Tabla de posiciones`, css, body)
}
export function openPrintWindow(html: string) {
  const printWindow = window.open('', '_blank', 'width=900,height=1100')
  if (!printWindow) return false
  printWindow.document.open()
  printWindow.document.write(html)
  printWindow.document.close()
  printWindow.focus()
  return true
}
export function loadImage(src: string) {
  return new Promise<HTMLImageElement | null>((resolve) => {
    const image = new Image()
    image.crossOrigin = 'anonymous'
    image.onload = () => resolve(image)
    image.onerror = () => resolve(null)
    image.src = src
  })
}
