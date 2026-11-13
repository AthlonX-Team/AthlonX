import type { PrintDivision, PrintDocument } from '../types'
import { loadImage } from '../utils-2'
import { drawContained, fitText, roundRect } from '../utils-3'
import type { night } from '../utils'

// Cabecera de la imagen para compartir: escudo, torneo, división y título de la tabla.
export async function drawShareHeader(
  ctx: CanvasRenderingContext2D,
  doc: PrintDocument,
  division: PrintDivision,
  {
    c,
    body,
    display,
    spacing,
  }: {
    c: typeof night
    body: string
    display: string
    spacing: (value: string) => void
  }
) {
  const [crest, brand] = await Promise.all([doc.crestUrl ? loadImage(doc.crestUrl) : Promise.resolve(null), loadImage(`${window.location.origin}/MarcaAthlonX/MarcaHorizontal.svg`)])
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
}
