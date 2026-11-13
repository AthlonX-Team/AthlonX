import { PrintDocument } from './types'
import { crestMarkup, escapeHtml, footerMarkup, headerMarkup, notesMarkup, pageFonts, paper, signed, tableMarkup } from './utils'

export function baseCss(fonts: ReturnType<typeof pageFonts>) {
  const c = paper
  return `${fonts.faces}
  @page { size: A4; margin: 0; }
  * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  body { margin: 0; background: ${c.surface}; color: ${c.text}; font-family: ${fonts.body}, Arial, sans-serif; }
  .page { width: 210mm; min-height: 297mm; padding: 11.5mm 12.7mm 8.5mm; display: flex; flex-direction: column; gap: 5.3mm; break-after: page; }
  .page:last-child { break-after: auto; }
  .head { display: flex; align-items: center; gap: 4.2mm; }
  .crest { object-fit: contain; flex-shrink: 0; }
  .crest.lg { width: 27mm; height: 15mm; }
  .crest.sm { width: 21mm; height: 11.5mm; }
  .monogram { display: flex; align-items: center; justify-content: center; flex-shrink: 0; border-radius: 10px; background: ${c.accent}; color: #07131e; font: 400 22px ${fonts.display}, sans-serif; }
  .monogram.lg { width: 15mm; height: 15mm; }
  .monogram.sm { width: 11.5mm; height: 11.5mm; font-size: 17px; }
  .league { flex: 1; min-width: 0; }
  .eyebrow { margin: 0; font-size: 9px; font-weight: 700; letter-spacing: .14em; text-transform: uppercase; color: ${c.muted}; }
  h1 { margin: 2px 0; font: 400 24px/1 ${fonts.display}, sans-serif; letter-spacing: .02em; text-transform: uppercase; }
  .sub { margin: 0; font-size: 10px; color: ${c.muted}; }
  .brand { display: flex; flex-direction: column; align-items: flex-end; gap: 6px; }
  .brand img { width: 33mm; height: auto; }
  .brand span { font-size: 9px; font-weight: 600; letter-spacing: .06em; color: ${c.muted}; }
  .rule { height: 3px; background: ${c.accent}; }
  .band { display: flex; align-items: center; gap: 4mm; padding: 4.8mm 5.8mm; border-radius: 14px; background: ${c.band}; color: ${c.bandText}; }
  .band > div:first-child { flex: 1; }
  .band .eyebrow { color: ${c.accent}; font-size: 10px; letter-spacing: .16em; }
  .band h2 { margin: 2px 0 0; font: 400 36px/1 ${fonts.display}, sans-serif; letter-spacing: .02em; }
  .metas { display: flex; gap: 5.8mm; }
  .metas p { margin: 0; font-size: 8px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; color: ${c.bandMuted}; }
  .metas b { display: block; margin-top: 3px; font-size: 12px; font-weight: 600; color: ${c.bandText}; }
  .rules { display: flex; align-items: center; gap: 6px; font-size: 9.5px; }
  .rules .label { font-size: 8.5px; font-weight: 700; letter-spacing: .12em; color: ${c.muted}; }
  .chip { padding: 3px 8px; border-radius: 6px; background: ${c.raised}; color: ${c.secondary}; font-weight: 600; }
  .legend { margin-left: auto; display: flex; align-items: center; gap: 6px; color: ${c.muted}; }
  .legend i, footer i { display: inline-block; width: 8px; height: 8px; border-radius: 2px; background: ${c.accent}; }
  .notice { padding: 10px 14px; border-radius: 10px; background: ${c.warningSoft}; color: ${c.warningText}; font-size: 10px; font-weight: 500; line-height: 15px; }
  table { width: 100%; border-collapse: collapse; table-layout: fixed; font-size: 11px; }
  col.c-pos { width: 30px; } col.c-n { width: 29px; } col.c-w { width: 36px; } col.c-d { width: 40px; } col.c-p { width: 44px; } col.c-a { width: 44px; } col.c-r { width: 72px; }
  thead th { padding: 8px 0; background: ${c.raised}; color: ${c.muted}; font-size: 8.5px; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; text-align: center; }
  thead th:first-child { border-radius: 8px 0 0 8px; } thead th:last-child { border-radius: 0 8px 8px 0; }
  thead th.team { text-align: left; } thead th.pts { color: ${c.accentText}; }
  tbody td { height: 38px; padding: 0; border-top: 1px solid ${c.line}; text-align: center; color: ${c.secondary}; }
  tbody tr:first-child td, tbody tr.cut + tr td { border-top: 0; }
  td.pos { position: relative; text-align: left; padding-left: 11px; font-weight: 700; color: ${c.muted}; }
  td.pos i { position: absolute; left: 0; top: 50%; width: 3px; height: 18px; margin-top: -9px; border-radius: 2px; }
  tr.in td.pos { color: ${c.accentText}; } tr.in td.pos i { background: ${c.accent}; }
  td.team { text-align: left; font-weight: 600; font-size: 11.5px; color: ${c.text}; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .badge { display: inline-flex; width: 24px; height: 24px; margin-right: 8px; vertical-align: middle; align-items: center; justify-content: center; overflow: hidden; border: 1px solid ${c.line}; border-radius: 7px; background: ${c.raised}; font-size: 8.5px; font-weight: 700; }
  .badge img { width: 100%; height: 100%; object-fit: cover; }
  td.soft { color: ${c.muted}; }
  td.adj { font-weight: 600; color: ${c.muted}; } td.adj.up { color: ${c.accentText}; } td.adj.down { color: ${c.dangerText}; }
  td.diff { font-weight: 600; } td.diff.up { color: ${c.accentText}; } td.diff.down { color: ${c.dangerText}; }
  td.pts { background: ${c.accentSoft}; color: ${c.text}; font-size: 13px; font-weight: 700; }
  td.recent { font-size: 0; } .dash { font-size: 11px; color: ${c.muted}; }
  .pill { display: inline-flex; width: 16px; height: 16px; margin: 0 1.5px; align-items: center; justify-content: center; border-radius: 4px; font-size: 8px; font-weight: 700; }
  .pill.G { background: ${c.accentSoft}; color: ${c.accentText}; } .pill.E { background: ${c.warningSoft}; color: ${c.warningText}; } .pill.P { background: ${c.dangerSoft}; color: ${c.dangerText}; }
  tr.cut td { height: 22px; border-top: 0; text-align: right; background: repeating-linear-gradient(90deg, ${c.accentText} 0 3px, transparent 3px 6px) left center / 100% 1px no-repeat; }
  tr.cut b { padding-left: 8px; background: ${c.surface}; color: ${c.accentText}; font-size: 8.5px; letter-spacing: .04em; }
  td.empty { padding: 14px; color: ${c.muted}; text-align: left; }
  .boxes { display: flex; gap: 14px; }
  .box { flex: 1; padding: 14px 16px; border-radius: 12px; background: ${c.raised}; }
  .box h3 { margin: 0 0 7px; font-size: 8.5px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; color: ${c.muted}; }
  .box p { margin: 0 0 6px; font-size: 10px; line-height: 15px; color: ${c.secondary}; }
  .box p.strong { color: ${c.text}; font-weight: 600; } .box p span { padding: 0 4px; color: ${c.muted}; font-weight: 400; } .box p em { color: ${c.muted}; font-style: normal; font-weight: 400; }
  .box p.danger { color: ${c.dangerText}; } .box p.plus { color: ${c.accentText}; }
  footer { margin-top: auto; padding-top: 12px; display: flex; justify-content: space-between; gap: 12px; border-top: 1px solid ${c.line}; font-size: 9px; color: ${c.muted}; }
  footer span:first-child { display: flex; align-items: center; gap: 6px; } footer i { width: 6px; height: 6px; }`
}
export function wrap(title: string, css: string, body: string) {
  return `<!doctype html><html lang="es"><head><meta charset="utf-8" /><title>${escapeHtml(title)}</title><style>${css}</style></head><body>${body}
  <script>window.addEventListener('load', function () { (document.fonts ? document.fonts.ready : Promise.resolve()).then(function () { setTimeout(function () { window.print() }, 150) }) }); window.addEventListener('afterprint', function () { window.close() });</script>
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
        ? `<div class="rules"><span class="label">PUNTUACIÓN</span>${doc.scoring.map(([label, value]) => `<span class="chip">${escapeHtml(label)} ${escapeHtml(value)}</span>`).join('')}${doc.options.zone && division.zone ? `<span class="legend"><i></i>${escapeHtml(division.zoneLabel)}</span>` : ''}</div>`
        : '<div class="notice">Tabla inicial: todavía no hay partidos jugados. Los equipos aparecen en orden alfabético y la zona de clasificación se marca desde la primera fecha.</div>'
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
    <div class="division-title"><i></i><h2>${escapeHtml(division.name)}</h2><span>${division.rows.length} equipos${division.zone && doc.options.zone ? ` · ${escapeHtml(division.zoneLabel.toLowerCase())}: ${division.zone}` : ''} · ${escapeHtml(division.cutLabel.toLowerCase())}</span></div>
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
    <div class="strip">${doc.options.zone ? '<span><i></i>Zona de clasificación</span>' : ''}<span>${doc.scoring.map(([label, value]) => `${escapeHtml(label)} ${escapeHtml(value)}`).join(' · ')}</span>${adjustments}</div>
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
