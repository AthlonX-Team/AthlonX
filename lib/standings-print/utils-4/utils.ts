import { PrintDivision, PrintDocument } from '../types';
import { loadImage } from '../utils-2';
import { drawContained, fitText, roundRect } from '../utils-3';
import { initialsOf, night, pageFonts, signed } from '../utils';

export async function shareImage(doc: PrintDocument, division: PrintDivision) {
  const { body, display } = pageFonts()
  await Promise.all([
    document.fonts.load(`600 30px ${body}`),
    document.fonts.load(`700 16px ${body}`),
    document.fonts.load(`400 40px ${display}`),
  ]).catch(() => undefined)
  const canvas = document.createElement('canvas')
  canvas.width = 1080
  canvas.height = 1350
  const ctx = canvas.getContext('2d')
  if (!ctx) return null
  const c = night
  const spacing = (value: string) => { if ('letterSpacing' in ctx) (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = value }
  ctx.fillStyle = c.bg
  ctx.fillRect(0, 0, 1080, 1350)
  // Líneas de cancha decorativas.
  for (const [x, alpha] of [[760, 0.1], [860, 0.06], [980, 0.12]]) {
    ctx.globalAlpha = alpha
    ctx.fillStyle = c.accent
    ctx.fillRect(x, 0, 3, 1350)
  }
  ctx.globalAlpha = 1

  const [crest, brand] = await Promise.all([
    doc.crestUrl ? loadImage(doc.crestUrl) : Promise.resolve(null),
    loadImage(`${window.location.origin}/MarcaAthlonX/MarcaHorizontal.svg`),
  ])
  let left = 72
  if (crest) {
    drawContained(ctx, crest, 72, 72, 158, 88)
    left = 72 + 158 + 24
  } else {
    ctx.fillStyle = c.accent
    roundRect(ctx, 72, 72, 88, 88, 20)
    ctx.fill()
    ctx.fillStyle = c.onAccent
    ctx.font = `400 44px ${display}`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(doc.monogram, 116, 118)
    left = 72 + 88 + 24
  }
  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = c.muted
  ctx.font = `700 16px ${body}`
  spacing('2px')
  ctx.fillText(fitText(ctx, doc.organizationName.toUpperCase(), 520), left, 108)
  ctx.fillStyle = c.text
  ctx.font = `400 40px ${display}`
  spacing('1px')
  ctx.fillText(fitText(ctx, doc.tournamentName.toUpperCase(), 520), left, 148)
  if (brand) drawContained(ctx, brand, 768, 96, 240, 40, 'right')

  ctx.fillStyle = c.accent
  ctx.font = `700 22px ${body}`
  spacing('3px')
  ctx.fillText(`${division.name} · ${division.cutLabel}`.toUpperCase(), 72, 222)
  ctx.fillStyle = c.text
  ctx.font = `400 124px ${display}`
  spacing('1px')
  ctx.fillText('TABLA DE POSICIONES', 72, 336)
  spacing('0px')

  // Tabla.
  const top = 376
  const footerTop = 1350 - 64 - 24
  const headerHeight = 56
  const rowHeight = Math.max(64, Math.min(116, Math.floor((footerTop - 40 - top - headerHeight - 16) / Math.max(1, division.rows.length))))
  const tableHeight = headerHeight + rowHeight * division.rows.length + 16
  ctx.fillStyle = c.surface
  roundRect(ctx, 72, top, 936, tableHeight, 24)
  ctx.fill()
  ctx.strokeStyle = c.line
  ctx.lineWidth = 1
  ctx.stroke()
  ctx.save()
  roundRect(ctx, 72, top, 936, tableHeight, 24)
  ctx.clip()
  const col = { pos: 72, team: 156, pj: 698, dif: 778, pts: 878, end: 1008 }
  ctx.fillStyle = c.muted
  ctx.font = `700 16px ${body}`
  spacing('2px')
  ctx.textBaseline = 'middle'
  const headY = top + 8 + headerHeight / 2
  ctx.textAlign = 'center'
  ctx.fillText('#', col.pos + 42, headY)
  ctx.textAlign = 'left'
  ctx.fillText('EQUIPO', col.team, headY)
  ctx.textAlign = 'center'
  ctx.fillText('PJ', col.pj + 40, headY)
  ctx.fillText('DIF', col.dif + 50, headY)
  ctx.fillStyle = c.accent
  ctx.fillText('PTS', col.pts + 65, headY)
  spacing('0px')
  const zone = doc.options.zone && division.started ? division.zone : 0
  division.rows.forEach((row, index) => {
    const y = top + 8 + headerHeight + index * rowHeight
    const middle = y + rowHeight / 2
    const qualified = index < zone
    ctx.strokeStyle = zone && index === zone ? c.accentLine : c.line
    ctx.setLineDash(zone && index === zone ? [8, 8] : [])
    ctx.beginPath()
    ctx.moveTo(72, y)
    ctx.lineTo(1008, y)
    ctx.stroke()
    ctx.setLineDash([])
    ctx.fillStyle = qualified ? c.accent : c.raised
    ctx.fillRect(col.pts, y, col.end - col.pts, rowHeight)
    if (qualified) {
      ctx.fillStyle = c.accent
      roundRect(ctx, col.pos + 20, middle - 22, 6, 44, 3)
      ctx.fill()
    }
    ctx.fillStyle = qualified ? c.accent : c.muted
    ctx.font = `400 40px ${display}`
    ctx.textAlign = 'center'
    ctx.fillText(String(index + 1), col.pos + 52, middle + 2)
    ctx.fillStyle = c.raised
    roundRect(ctx, col.team, middle - 28, 56, 56, 14)
    ctx.fill()
    ctx.strokeStyle = c.lineStrong
    ctx.stroke()
    ctx.fillStyle = c.text
    ctx.font = `700 18px ${body}`
    ctx.fillText(initialsOf(row.name), col.team + 28, middle + 1)
    ctx.textAlign = 'left'
    ctx.font = `600 30px ${body}`
    ctx.fillText(fitText(ctx, `${row.name}${row.adjustment ? ' *' : ''}`, col.pj - col.team - 96), col.team + 76, middle + 1)
    ctx.textAlign = 'center'
    ctx.fillStyle = c.secondary
    ctx.font = `400 28px ${body}`
    ctx.fillText(String(row.played), col.pj + 40, middle + 1)
    const diff = row.pointsFor - row.pointsAgainst
    ctx.fillStyle = diff > 0 ? c.accent : diff < 0 ? c.danger : c.muted
    ctx.font = `600 28px ${body}`
    ctx.fillText(signed(diff), col.dif + 50, middle + 1)
    ctx.fillStyle = qualified ? c.onAccent : c.text
    ctx.font = `400 52px ${display}`
    ctx.fillText(row.points < 0 ? `−${Math.abs(row.points)}` : String(row.points), col.pts + 65, middle + 3)
  })
  ctx.restore()

  // Pie.
  ctx.textAlign = 'left'
  ctx.textBaseline = 'middle'
  const footY = 1350 - 64 - 12
  let x = 72
  if (zone) {
    ctx.fillStyle = c.accent
    roundRect(ctx, x, footY - 8, 16, 16, 4)
    ctx.fill()
    ctx.fillStyle = c.muted
    ctx.font = `500 20px ${body}`
    ctx.fillText(division.zoneLabel, x + 26, footY)
    x += 26 + ctx.measureText(division.zoneLabel).width + 28
  }
  const adjustment = division.adjustments[0]
  if (adjustment && doc.options.notes) {
    ctx.fillStyle = c.muted
    ctx.font = `500 20px ${body}`
    ctx.fillText(fitText(ctx, `* ${adjustment.team} ${signed(adjustment.amount)}${adjustment.reason ? ` por ${adjustment.reason.toLowerCase()}` : ''}`, 820 - x), x, footY)
  }
  ctx.textAlign = 'right'
  ctx.fillStyle = c.accent
  ctx.font = `700 20px ${body}`
  ctx.fillText('athlonx.world', 1008, footY)

  return new Promise<Blob | null>((resolve) => {
    try { canvas.toBlob((blob) => resolve(blob), 'image/png') } catch { resolve(null) }
  })
}
